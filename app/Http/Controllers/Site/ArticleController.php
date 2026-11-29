<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    /**
     * List published insights, filterable by category. The newest one is featured above
     * the first unfiltered page and left out of the grid, so every full page fills its rows.
     */
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'category' => ['nullable', 'string', 'max:50'],
        ]);

        $category = $filters['category'] ?? null;

        $featured = $category
            ? null
            : Article::query()->published()->latest('published_at')->latest('id')->first();

        $articles = Article::query()
            ->published()
            ->when($category, fn (Builder $query, string $category) => $query->where('category', $category))
            ->when($featured, fn (Builder $query, Article $featured) => $query->whereKeyNot($featured->id))
            ->latest('published_at')
            ->latest('id')
            ->paginate(6)
            ->withQueryString();

        return Inertia::render('site/insights/index', [
            'featured' => $featured && $articles->onFirstPage()
                ? (new ArticleResource($featured))->resolve()
                : null,
            'articles' => [
                'data' => ArticleResource::collection($articles->items())->resolve(),
                'meta' => [
                    'current_page' => $articles->currentPage(),
                    'last_page' => $articles->lastPage(),
                    'total' => $articles->total(),
                ],
            ],
            'filters' => ['category' => $category ?? ''],
            'categories' => Article::query()->published()->whereNotNull('category')->distinct()->orderBy('category')->pluck('category'),
        ]);
    }

    /**
     * Show a published insight with related services and other insights.
     */
    public function show(Request $request, Article $article): Response
    {
        abort_unless($article->isPublished(), 404);

        $this->recordView($request, $article);

        $article->load(['author', 'services']);

        return Inertia::render('site/insights/show', [
            'article' => (new ArticleResource($article))->resolve(),
            'shareUrl' => route('insights.show', $article->slug),
            'relatedArticles' => ArticleResource::collection(
                Article::query()->published()->whereKeyNot($article->id)->latest('published_at')->limit(3)->get(),
            )->resolve(),
        ])->withViewData('seo', [
            'title' => $article->meta_title ?: $article->title,
            'description' => $article->meta_description ?: $article->excerpt,
            'image' => $article->cover_image_url ? url($article->cover_image_url) : null,
            'type' => 'article',
        ]);
    }

    /**
     * Count a reader once per session. Admins, prefetches, crawlers and the bots that
     * build link previews are left out.
     */
    private function recordView(Request $request, Article $article): void
    {
        $sessionKey = "viewed_articles.{$article->id}";

        if (
            $request->session()->has($sessionKey)
            || $request->user()?->is_admin
            || $request->prefetch()
            || $this->isBot($request->userAgent())
        ) {
            return;
        }

        $article->recordView();
        $request->session()->put($sessionKey, true);
    }

    private function isBot(?string $userAgent): bool
    {
        return blank($userAgent) || Str::isMatch(
            '/(?<!cu)bot|crawl|spider|slurp|preview|facebookexternalhit|^whatsapp|headless|lighthouse|curl|wget|python|go-http-client/i',
            $userAgent,
        );
    }
}

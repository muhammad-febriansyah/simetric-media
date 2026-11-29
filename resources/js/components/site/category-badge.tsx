import type { ComponentProps } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/** Similar hues are kept apart, so neighbouring positions are easy to tell apart. */
const palette = [
    'bg-sky-100 text-sky-800',
    'bg-amber-100 text-amber-900',
    'bg-emerald-100 text-emerald-800',
    'bg-pink-100 text-pink-800',
    'bg-indigo-100 text-indigo-800',
    'bg-orange-100 text-orange-900',
    'bg-teal-100 text-teal-800',
    'bg-fuchsia-100 text-fuchsia-800',
    'bg-lime-100 text-lime-900',
    'bg-violet-100 text-violet-800',
    'bg-red-100 text-red-800',
    'bg-cyan-100 text-cyan-800',
    'bg-yellow-100 text-yellow-900',
    'bg-blue-100 text-blue-800',
    'bg-green-100 text-green-800',
    'bg-rose-100 text-rose-800',
    'bg-purple-100 text-purple-800',
];

/** Fixed colors so the main insight and portfolio categories never share one. */
const knownCategories: Record<string, string> = {
    // Insight
    'ai & otomasi': 'bg-violet-100 text-violet-800',
    'aplikasi mobile': 'bg-emerald-100 text-emerald-800',
    'digital marketing': 'bg-orange-100 text-orange-900',
    'go digital umkm': 'bg-amber-100 text-amber-900',
    'social media': 'bg-pink-100 text-pink-800',
    'transformasi digital': 'bg-teal-100 text-teal-800',
    website: 'bg-sky-100 text-sky-800',
    strategi: 'bg-indigo-100 text-indigo-800',
    teknologi: 'bg-cyan-100 text-cyan-800',
    operasional: 'bg-lime-100 text-lime-900',
    // Portfolio
    'legalitas & perizinan': 'bg-indigo-100 text-indigo-800',
    'omnichannel & ai': 'bg-fuchsia-100 text-fuchsia-800',
    'rekrutmen & karier': 'bg-orange-100 text-orange-900',
};

/** Categories are free text, so unlisted ones get a stable color from their name. */
function categoryColor(category: string): string {
    const name = category.trim().toLowerCase();

    if (Object.hasOwn(knownCategories, name)) {
        return knownCategories[name];
    }

    const hash = Array.from(name).reduce(
        (total, character) => (total * 31 + character.charCodeAt(0)) >>> 0,
        0,
    );

    return palette[hash % palette.length];
}

type ColorBadgeProps = Omit<ComponentProps<typeof Badge>, 'variant'> & {
    /** Position or record id; consecutive values never share a color within the palette. */
    colorIndex: number;
};

/**
 * Badge colored by position or record id, for lists whose items must differ.
 */
export function ColorBadge({
    colorIndex,
    className,
    ...props
}: ColorBadgeProps) {
    return (
        <Badge
            className={cn(
                'font-semibold',
                palette[colorIndex % palette.length],
                className,
            )}
            {...props}
        />
    );
}

/** Industry badge with the same color on every page. */
export function IndustryBadge({
    industry,
}: {
    industry: { id: number; name: string };
}) {
    return (
        <ColorBadge colorIndex={industry.id - 1}>{industry.name}</ColorBadge>
    );
}

/** Service badge with the same color on every page. */
export function ServiceBadge({
    service,
}: {
    service: { id: number; name: string };
}) {
    return <ColorBadge colorIndex={service.id + 4}>{service.name}</ColorBadge>;
}

/**
 * Insight or portfolio category badge, colored consistently per category.
 */
export function CategoryBadge({ category }: { category: string }) {
    return (
        <Badge className={cn('font-semibold', categoryColor(category))}>
            {category}
        </Badge>
    );
}

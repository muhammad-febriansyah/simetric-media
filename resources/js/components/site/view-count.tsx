import { EyeIcon } from 'lucide-react';

/**
 * Eye icon with the total readers of an insight.
 */
export function ViewCount({ count }: { count: number }) {
    const total = count.toLocaleString('id-ID');

    return (
        <span className="flex items-center gap-1.5" title={`${total} pembaca`}>
            <EyeIcon className="size-4" aria-hidden />
            {total}
            <span className="sr-only"> pembaca</span>
        </span>
    );
}

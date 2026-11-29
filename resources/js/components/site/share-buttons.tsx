import {
    CheckIcon,
    FacebookIcon,
    LinkIcon,
    LinkedinIcon,
    SendIcon,
    Share2Icon,
} from 'lucide-react';
import { useSyncExternalStore } from 'react';
import type { ComponentType, SVGProps } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { cn } from '@/lib/utils';

function WhatsappIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
    );
}

function XIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
    );
}

/** Spaces become %20: WhatsApp and Telegram show the "+" of URLSearchParams literally. */
function query(params: Record<string, string>): string {
    return Object.entries(params)
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&');
}

const NETWORKS: {
    label: string;
    icon: ComponentType<{ className?: string }>;
    className: string;
    href: (url: string, title: string) => string;
}[] = [
    {
        label: 'WhatsApp',
        icon: WhatsappIcon,
        className: 'hover:bg-[#25d366] hover:text-white',
        href: (url, title) =>
            `https://wa.me/?${query({ text: `${title}\n${url}` })}`,
    },
    {
        label: 'Facebook',
        icon: FacebookIcon,
        className: 'hover:bg-[#1877f2] hover:text-white',
        href: (url) =>
            `https://www.facebook.com/sharer/sharer.php?${query({ u: url })}`,
    },
    {
        label: 'X',
        icon: XIcon,
        className: 'hover:bg-black hover:text-white',
        href: (url, title) =>
            `https://x.com/intent/post?${query({ url, text: title })}`,
    },
    {
        label: 'LinkedIn',
        icon: LinkedinIcon,
        className: 'hover:bg-[#0a66c2] hover:text-white',
        href: (url) =>
            `https://www.linkedin.com/sharing/share-offsite/?${query({ url })}`,
    },
    {
        label: 'Telegram',
        icon: SendIcon,
        className: 'hover:bg-[#229ed9] hover:text-white',
        href: (url, title) =>
            `https://t.me/share/url?${query({ url, text: title })}`,
    },
];

/**
 * Share links for social media, a copy-link button, and the device's share sheet
 * where supported (the only way to reach apps such as Instagram and TikTok).
 */
export function ShareButtons({
    url,
    title,
    className,
}: {
    url: string;
    title: string;
    className?: string;
}) {
    const [copiedText, copy] = useClipboard();
    const canUseShareSheet = useSyncExternalStore(
        () => () => {},
        () => typeof navigator.share === 'function',
        () => false,
    );

    const copyLink = async () => {
        if (await copy(url)) {
            toast.success('Tautan artikel disalin.');
        } else {
            toast.error('Tautan gagal disalin.');
        }
    };

    return (
        <div className={cn('flex flex-wrap items-center gap-2', className)}>
            {NETWORKS.map((network) => (
                <Button
                    key={network.label}
                    variant="secondary"
                    size="icon-sm"
                    className={network.className}
                    asChild
                >
                    <a
                        href={network.href(url, title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Bagikan ke ${network.label}`}
                        title={`Bagikan ke ${network.label}`}
                    >
                        <network.icon className="size-4" />
                    </a>
                </Button>
            ))}
            <Button
                variant="secondary"
                size="icon-sm"
                aria-label="Salin tautan"
                title="Salin tautan"
                onClick={copyLink}
            >
                {copiedText === url ? <CheckIcon /> : <LinkIcon />}
            </Button>
            {canUseShareSheet && (
                <Button
                    variant="secondary"
                    size="icon-sm"
                    aria-label="Bagikan lewat aplikasi lain"
                    title="Bagikan lewat aplikasi lain"
                    onClick={() => {
                        // Rejects when the visitor closes the share sheet.
                        navigator.share({ title, url }).catch(() => {});
                    }}
                >
                    <Share2Icon />
                </Button>
            )}
        </div>
    );
}

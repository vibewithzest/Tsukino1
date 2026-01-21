// BrowseCard - List and Grid view cards for browse page (Comix.to style)
import { component$ } from '@builder.io/qwik';
import { Link } from '@builder.io/qwik-city';
import type { SearchResult } from '~/lib/types';
import { IconStar, IconUsers, IconBook, IconPlus } from './Icons';

interface BrowseCardProps {
    manga: SearchResult;
    view: 'grid' | 'list';
    rank?: number;
}

export const BrowseCard = component$<BrowseCardProps>(({ manga, view, rank }) => {
    const proxyUrl = `/api/proxy?url=${encodeURIComponent(manga.cover)}`;

    if (view === 'grid') {
        return (
            <Link href={`/manga/${manga.id}`} class="group relative">
                <div class="relative aspect-[2/3] overflow-hidden rounded-lg bg-bg-elevated">
                    <img
                        src={proxyUrl}
                        alt={manga.title}
                        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        width={180}
                        height={270}
                    />
                    {/* Rank Badge */}
                    {rank && (
                        <div class="absolute top-1 left-1 bg-accent/90 text-white text-xs font-bold px-1.5 py-0.5 rounded">
                            #{rank}
                        </div>
                    )}
                    {/* Rating Badge */}
                    {manga.rating && (
                        <div class="absolute top-1 right-1 bg-black/70 text-yellow-400 text-xs font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                            <IconStar class="w-3 h-3" />
                            {manga.rating}
                        </div>
                    )}
                    {/* Status Badge */}
                    {manga.status && (
                        <div class={`absolute bottom-1 left-1 text-xs px-1.5 py-0.5 rounded ${manga.status === 'Completed' ? 'bg-green-500/80' : 'bg-accent/80'
                            } text-white`}>
                            {manga.status}
                        </div>
                    )}
                    {/* Add Button */}
                    <button
                        class="absolute bottom-1 right-1 bg-bg-primary/80 hover:bg-accent text-text p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick$={(e) => e.preventDefault()}
                    >
                        <IconPlus class="w-4 h-4" />
                    </button>
                </div>
                <h3 class="mt-2 text-sm font-medium text-text line-clamp-2 group-hover:text-accent transition-colors">
                    {manga.title}
                </h3>
                {/* Meta info */}
                <div class="mt-1 flex items-center gap-2 text-xs text-text-muted">
                    {manga.type && <span class="uppercase">{manga.type}</span>}
                    {manga.latestChapter && <span>{manga.latestChapter}</span>}
                </div>
            </Link>
        );
    }

    // List View (Comix.to style)
    return (
        <div class="flex gap-4 p-4 card card-hover group">
            {/* Cover */}
            <Link href={`/manga/${manga.id}`} class="flex-shrink-0">
                <div class="relative w-20 h-28 md:w-24 md:h-36 overflow-hidden rounded-lg bg-bg-elevated">
                    <img
                        src={proxyUrl}
                        alt={manga.title}
                        class="h-full w-full object-cover"
                        loading="lazy"
                        width={96}
                        height={144}
                    />
                    {/* Add Button */}
                    <button
                        class="absolute bottom-1 right-1 bg-bg-primary/80 hover:bg-accent text-text p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick$={(e) => e.preventDefault()}
                    >
                        <IconPlus class="w-3 h-3" />
                    </button>
                </div>
            </Link>

            {/* Content */}
            <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2">
                    <Link href={`/manga/${manga.id}`} class="hover:text-accent transition-colors">
                        <h3 class="font-semibold text-text line-clamp-1">{manga.title}</h3>
                    </Link>
                    {rank && (
                        <span class="flex-shrink-0 text-xs text-text-muted">#{rank}</span>
                    )}
                </div>

                {/* Badges Row */}
                <div class="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    {manga.type && (
                        <span class="px-1.5 py-0.5 bg-accent/20 text-accent rounded uppercase font-medium">
                            {manga.type}
                        </span>
                    )}
                    {manga.status && (
                        <span class={`px-1.5 py-0.5 rounded ${manga.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
                            }`}>
                            {manga.status}
                        </span>
                    )}
                    {manga.latestChapter && (
                        <span class="text-text-muted">{manga.latestChapter}</span>
                    )}
                    {manga.views && (
                        <span class="flex items-center gap-1 text-text-muted">
                            <IconUsers class="w-3 h-3" />
                            {manga.views.toLocaleString()}
                        </span>
                    )}
                </div>

                {/* Rating */}
                {manga.rating && (
                    <div class="mt-1 flex items-center gap-1 text-yellow-400 text-sm">
                        <IconStar class="w-4 h-4" />
                        <span class="font-bold">{manga.rating}</span>
                    </div>
                )}

                {/* Authors (if available) */}
                {manga.authors && manga.authors.length > 0 && (
                    <p class="mt-1 text-xs text-text-muted line-clamp-1">
                        by {manga.authors.join(', ')}
                    </p>
                )}
            </div>
        </div>
    );
});

export default BrowseCard;


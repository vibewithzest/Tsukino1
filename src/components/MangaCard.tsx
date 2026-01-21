// MangaCard Component - Consistent sizing with icons
import { component$ } from '@builder.io/qwik';
import type { SearchResult } from '~/lib/types';
import { IconBook, IconStar, IconUser } from './Icons';

interface Props {
    manga: SearchResult;
}

export const MangaCard = component$<Props>(({ manga }) => {
    const proxyUrl = `/api/proxy?url=${encodeURIComponent(manga.cover)}`;

    return (
        <a
            href={`/manga/${manga.id}`}
            class="group block card card-hover overflow-hidden animate-fade-in h-full"
        >
            {/* Cover Image - Fixed aspect ratio */}
            <div class="relative aspect-[2/3] bg-bg-secondary overflow-hidden">
                <img
                    src={proxyUrl}
                    alt={manga.title}
                    loading="lazy"
                    width={200}
                    height={300}
                    class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {/* Gradient overlay */}
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Status badge */}
                {manga.status && (
                    <span class="absolute top-2 left-2 px-2 py-0.5 text-xs font-medium bg-accent/90 text-white rounded flex items-center gap-1">
                        <IconBook class="w-3 h-3" />
                        {manga.status}
                    </span>
                )}

                {/* Latest chapter on hover */}
                {manga.latestChapter && (
                    <span class="absolute bottom-2 left-2 right-2 text-xs text-white/90 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                        {manga.latestChapter}
                    </span>
                )}
            </div>

            {/* Info Section */}
            <div class="p-3 flex flex-col gap-1">
                {/* Title - Fixed 2 lines */}
                <h3 class="text-sm font-medium text-text line-clamp-2 min-h-[2.5rem] group-hover:text-accent transition-colors">
                    {manga.title}
                </h3>

                {/* Meta info */}
                <div class="flex items-center gap-3 text-xs text-text-muted">
                    {manga.rating && manga.rating !== 'N/A' && (
                        <span class="flex items-center gap-1">
                            <IconStar class="w-3 h-3 text-yellow-500" />
                            {manga.rating}
                        </span>
                    )}
                    {manga.authors && manga.authors.length > 0 && (
                        <span class="flex items-center gap-1 truncate">
                            <IconUser class="w-3 h-3" />
                            {manga.authors[0]}
                        </span>
                    )}
                </div>

                {/* Source badge */}
                {manga.source && (
                    <span class="text-xs text-text-muted/60 capitalize mt-1">
                        via {manga.source}
                    </span>
                )}
            </div>
        </a>
    );
});

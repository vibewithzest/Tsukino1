// MangaGrid Component - Responsive grid layout
import { component$ } from '@builder.io/qwik';
import type { SearchResult } from '~/lib/types';
import { MangaCard } from './MangaCard';

interface Props {
    items: SearchResult[];
    loading?: boolean;
}

export const MangaGrid = component$<Props>(({ items, loading }) => {
    if (loading) {
        return (
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} class="card overflow-hidden animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                        <div class="aspect-[3/4] skeleton" />
                        <div class="p-3 space-y-2">
                            <div class="h-4 skeleton rounded" />
                            <div class="h-3 w-1/2 skeleton rounded" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (!items.length) {
        return (
            <div class="text-center py-12 text-text-muted">
                <p>No manga found</p>
            </div>
        );
    }

    return (
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {items.map((manga, i) => (
                <div key={manga.id} style={{ animationDelay: `${i * 30}ms` }}>
                    <MangaCard manga={manga} />
                </div>
            ))}
        </div>
    );
});

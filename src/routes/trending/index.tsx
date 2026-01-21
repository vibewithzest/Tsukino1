// Trending Page - Trending Manga and Webtoon/Manhwa tabs
import { component$, useSignal } from '@builder.io/qwik';
import { routeLoader$ } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';
// import type { SearchResult } from '~/lib/types'; // Unused
import { BrowseCard } from '~/components/BrowseCard';
import { IconTrendingUp } from '~/components/Icons';

export const useTrendingData = routeLoader$(async () => {
    const [trending, manhwa, manhua] = await Promise.all([
        aggregator.getTrending(),
        aggregator.getManhwa(),
        aggregator.getManhua(),
    ]);
    return { trending, manhwa, manhua };
});

export default component$(() => {
    const data = useTrendingData();
    const activeTab = useSignal<'all' | 'manga' | 'manhwa' | 'manhua'>('all');
    const view = useSignal<'grid' | 'list'>('grid');

    const getCurrentData = () => {
        switch (activeTab.value) {
            case 'manga':
                return data.value.trending.filter(m => m.type?.toLowerCase() === 'manga');
            case 'manhwa':
                return data.value.manhwa;
            case 'manhua':
                return data.value.manhua;
            default:
                return data.value.trending;
        }
    };

    const tabs = [
        { id: 'all', label: 'All Trending', count: data.value.trending.length },
        { id: 'manga', label: 'Manga', count: data.value.trending.filter(m => m.type?.toLowerCase() === 'manga').length },
        { id: 'manhwa', label: 'Manhwa', count: data.value.manhwa.length },
        { id: 'manhua', label: 'Manhua', count: data.value.manhua.length },
    ];

    return (
        <div class="container-page py-6">
            {/* Header */}
            <div class="flex items-center gap-3 mb-6">
                <IconTrendingUp class="w-8 h-8 text-accent" />
                <h1 class="title-section">Trending Now</h1>
            </div>

            {/* Tabs */}
            <div class="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        class={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeTab.value === tab.id
                            ? 'bg-accent text-white'
                            : 'bg-bg-elevated text-text-muted hover:text-text'
                            }`}
                        onClick$={() => activeTab.value = tab.id as any}
                    >
                        {tab.label}
                        <span class="ml-1 opacity-70">({tab.count})</span>
                    </button>
                ))}
            </div>

            {/* View Toggle */}
            <div class="flex items-center justify-between mb-4">
                <p class="text-sm text-text-muted">
                    {getCurrentData().length} titles
                </p>
                <div class="flex items-center gap-1 bg-bg-elevated rounded-lg p-1">
                    <button
                        class={`p-2 rounded ${view.value === 'grid' ? 'bg-accent text-white' : 'text-text-muted'}`}
                        onClick$={() => view.value = 'grid'}
                    >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                        </svg>
                    </button>
                    <button
                        class={`p-2 rounded ${view.value === 'list' ? 'bg-accent text-white' : 'text-text-muted'}`}
                        onClick$={() => view.value = 'list'}
                    >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Grid/List */}
            <div class={view.value === 'grid'
                ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4'
                : 'grid gap-3'
            }>
                {getCurrentData().map((manga, index) => (
                    <BrowseCard
                        key={manga.id}
                        manga={manga}
                        view={view.value}
                        rank={index + 1}
                    />
                ))}
            </div>

            {getCurrentData().length === 0 && (
                <div class="text-center py-16">
                    <IconTrendingUp class="w-16 h-16 text-text-muted mx-auto mb-4" />
                    <p class="text-text-muted">No trending titles found.</p>
                </div>
            )}
        </div>
    );
});

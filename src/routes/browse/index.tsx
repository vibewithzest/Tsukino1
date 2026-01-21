// Browse Page - Advanced filtering with grid/list views
import { component$, useSignal, useTask$, $ } from '@builder.io/qwik';
import { routeLoader$, useLocation, useNavigate } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';
import type { SearchResult } from '~/lib/types';
import { BrowseCard } from '~/components/BrowseCard';
import { IconSearch, IconX, IconList, IconGrid, IconChevronLeft, IconChevronRight } from '~/components/Icons';

// Route loader with filters
export const useBrowseData = routeLoader$(async ({ url }) => {
    const query = url.searchParams.get('q') || '';
    const sort = url.searchParams.get('sort') || 'views_30d';
    const types = url.searchParams.getAll('type');
    const genres = url.searchParams.getAll('genre').map(Number).filter(Boolean);
    const statuses = url.searchParams.getAll('status');
    const page = parseInt(url.searchParams.get('page') || '1');

    try {
        const results = await aggregator.browse({
            query: query || undefined,
            sort,
            types: types.length ? types : undefined,
            genres: genres.length ? genres : undefined,
            statuses: statuses.length ? statuses : undefined,
            page,
            limit: 24,
        });
        return { results, query, sort, types, genres, statuses, page };
    } catch {
        return { results: [], query, sort, types, genres, statuses, page };
    }
});

export default component$(() => {
    const data = useBrowseData();
    const location = useLocation();
    const nav = useNavigate();

    const view = useSignal<'grid' | 'list'>('list');
    const showFilters = useSignal(false);
    const searchQuery = useSignal(data.value.query);

    // Filter options
    const sortOptions = [
        { value: 'views_7d', label: 'Trending' },
        { value: 'views_30d', label: 'Popular' },
        { value: 'chapter_updated_at', label: 'Latest' },
        { value: 'created_at', label: 'Newest' },
        { value: 'rated_avg', label: 'Top Rated' },
        { value: 'follows_total', label: 'Most Followed' },
        { value: 'title', label: 'Title' },
    ];

    const typeOptions = [
        { value: 'manga', label: 'Manga' },
        { value: 'manhwa', label: 'Manhwa' },
        { value: 'manhua', label: 'Manhua' },
    ];

    const statusOptions = [
        { value: 'releasing', label: 'Ongoing' },
        { value: 'finished', label: 'Completed' },
        { value: 'on_hiatus', label: 'Hiatus' },
    ];

    const genreOptions = aggregator.GENRES.slice(0, 20);

    // Search handler
    const handleSearch = $(() => {
        const params = new URLSearchParams(location.url.search);
        if (searchQuery.value) {
            params.set('q', searchQuery.value);
        } else {
            params.delete('q');
        }
        params.delete('page');
        nav(`/browse?${params.toString()}`);
    });

    // Filter change handler
    const updateFilter = $((key: string, value: string, checked: boolean) => {
        const params = new URLSearchParams(location.url.search);
        const current = params.getAll(key);

        if (checked && !current.includes(value)) {
            params.append(key, value);
        } else if (!checked) {
            params.delete(key);
            current.filter(v => v !== value).forEach(v => params.append(key, v));
        }
        params.delete('page');
        nav(`/browse?${params.toString()}`);
    });

    // Sort change handler
    const updateSort = $((newSort: string) => {
        const params = new URLSearchParams(location.url.search);
        params.set('sort', newSort);
        params.delete('page');
        nav(`/browse?${params.toString()}`);
    });

    // Pagination
    const goToPage = $((newPage: number) => {
        const params = new URLSearchParams(location.url.search);
        params.set('page', String(newPage));
        nav(`/browse?${params.toString()}`);
    });

    return (
        <div class="container-page py-6">
            {/* Header */}
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <h1 class="title-section">Browse Manga</h1>

                {/* Search Bar */}
                <div class="flex items-center gap-2 flex-1 max-w-md">
                    <div class="relative flex-1">
                        <IconSearch class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search manga..."
                            class="w-full pl-10 pr-10 py-2 bg-bg-elevated border border-border rounded-lg text-text placeholder:text-text-muted focus:outline-none focus:border-accent"
                            value={searchQuery.value}
                            onInput$={(e) => searchQuery.value = (e.target as HTMLInputElement).value}
                            onKeyDown$={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        {searchQuery.value && (
                            <button
                                class="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
                                onClick$={() => { searchQuery.value = ''; handleSearch(); }}
                            >
                                <IconX class="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    <button
                        class="btn-ghost px-4 py-2 flex items-center gap-2"
                        onClick$={() => showFilters.value = !showFilters.value}
                    >
                        <span class="hidden md:inline">Filters</span>
                        <span class={`transition-transform ${showFilters.value ? 'rotate-180' : ''}`}>▼</span>
                    </button>
                </div>

                {/* View Toggle */}
                <div class="flex items-center gap-1 bg-bg-elevated rounded-lg p-1">
                    <button
                        class={`p-2 rounded ${view.value === 'list' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'}`}
                        onClick$={() => view.value = 'list'}
                        title="List View"
                    >
                        <IconList class="w-5 h-5" />
                    </button>
                    <button
                        class={`p-2 rounded ${view.value === 'grid' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'}`}
                        onClick$={() => view.value = 'grid'}
                        title="Grid View"
                    >
                        <IconGrid class="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Filters Panel */}
            {showFilters.value && (
                <div class="mb-6 p-4 card space-y-4">
                    {/* Sort */}
                    <div>
                        <label class="block text-sm text-text-muted mb-2">Sort By</label>
                        <div class="flex flex-wrap gap-2">
                            {sortOptions.map(opt => (
                                <button
                                    key={opt.value}
                                    class={`px-3 py-1.5 rounded-full text-sm transition-colors ${data.value.sort === opt.value
                                            ? 'bg-accent text-white'
                                            : 'bg-bg-elevated text-text-muted hover:text-text'
                                        }`}
                                    onClick$={() => updateSort(opt.value)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Type Filter */}
                    <div>
                        <label class="block text-sm text-text-muted mb-2">Type</label>
                        <div class="flex flex-wrap gap-2">
                            {typeOptions.map(opt => (
                                <label key={opt.value} class="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.value.types.includes(opt.value)}
                                        onChange$={(e) => updateFilter('type', opt.value, (e.target as HTMLInputElement).checked)}
                                        class="accent-accent"
                                    />
                                    <span class="text-sm text-text">{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label class="block text-sm text-text-muted mb-2">Status</label>
                        <div class="flex flex-wrap gap-2">
                            {statusOptions.map(opt => (
                                <label key={opt.value} class="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.value.statuses.includes(opt.value)}
                                        onChange$={(e) => updateFilter('status', opt.value, (e.target as HTMLInputElement).checked)}
                                        class="accent-accent"
                                    />
                                    <span class="text-sm text-text">{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Genre Filter */}
                    <div>
                        <label class="block text-sm text-text-muted mb-2">Genres</label>
                        <div class="flex flex-wrap gap-2">
                            {genreOptions.map(genre => (
                                <label key={genre.id} class="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.value.genres.includes(genre.id)}
                                        onChange$={(e) => updateFilter('genre', String(genre.id), (e.target as HTMLInputElement).checked)}
                                        class="accent-accent"
                                    />
                                    <span class="text-sm text-text">{genre.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Results Count */}
            <div class="mb-4 text-sm text-text-muted">
                {data.value.results.length} results
                {data.value.query && <span> for "{data.value.query}"</span>}
            </div>

            {/* Results Grid/List */}
            {data.value.results.length > 0 ? (
                <div class={view.value === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4'
                    : 'grid gap-3'
                }>
                    {data.value.results.map((manga, index) => (
                        <BrowseCard
                            key={manga.id}
                            manga={manga}
                            view={view.value}
                            rank={(data.value.page - 1) * 24 + index + 1}
                        />
                    ))}
                </div>
            ) : (
                <div class="text-center py-16">
                    <IconSearch class="w-16 h-16 text-text-muted mx-auto mb-4" />
                    <p class="text-text-muted">No manga found. Try different filters.</p>
                </div>
            )}

            {/* Pagination */}
            {data.value.results.length > 0 && (
                <div class="mt-8 flex items-center justify-center gap-2">
                    <button
                        class="btn-ghost p-2 disabled:opacity-50"
                        disabled={data.value.page <= 1}
                        onClick$={() => goToPage(data.value.page - 1)}
                    >
                        <IconChevronLeft class="w-5 h-5" />
                    </button>

                    {/* Page Numbers */}
                    {[...Array(5)].map((_, i) => {
                        const pageNum = Math.max(1, data.value.page - 2) + i;
                        return (
                            <button
                                key={pageNum}
                                class={`w-10 h-10 rounded-lg font-medium transition-colors ${pageNum === data.value.page
                                        ? 'bg-accent text-white'
                                        : 'bg-bg-elevated text-text-muted hover:text-text'
                                    }`}
                                onClick$={() => goToPage(pageNum)}
                            >
                                {pageNum}
                            </button>
                        );
                    })}

                    <button
                        class="btn-ghost p-2"
                        onClick$={() => goToPage(data.value.page + 1)}
                    >
                        <IconChevronRight class="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    );
});

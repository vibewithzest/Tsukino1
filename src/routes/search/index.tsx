// Search Page - Advanced search with filters
import { component$, useSignal, $ } from '@builder.io/qwik';
import { routeLoader$, useLocation, useNavigate } from '@builder.io/qwik-city';
import { MangaGrid } from '~/components/MangaGrid';
import * as aggregator from '~/lib/api/aggregator';
import type { SearchResult } from '~/lib/types';
import { IconSearch, IconTrendingUp, IconClock, IconLoader, IconFilter } from '~/components/Icons';

// Genres list
const GENRES = [
    'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
    'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life',
    'Sports', 'Supernatural', 'Thriller', 'Isekai', 'Mecha'
];

// Status options
const STATUSES = ['Ongoing', 'Completed', 'Hiatus', 'Cancelled'];

// Types
const TYPES = ['Manga', 'Manhwa', 'Manhua', 'One-shot', 'Doujinshi'];

export const useSearchResults = routeLoader$(async ({ url }) => {
    const query = url.searchParams.get('q');
    const sort = url.searchParams.get('sort');
    const genre = url.searchParams.get('genre');

    if (query) {
        return await aggregator.searchManga(query);
    }

    if (genre) {
        // Search by genre
        return await aggregator.searchManga(genre);
    }

    if (sort === 'latest') {
        return await aggregator.getLatest();
    }

    return await aggregator.getTrending();
});

export default component$(() => {
    const results = useSearchResults();
    const location = useLocation();
    const nav = useNavigate();

    const searchQuery = useSignal(location.url.searchParams.get('q') || '');
    const isSearching = useSignal(false);
    const showFilters = useSignal(false);

    // Filter states
    const selectedGenres = useSignal<string[]>([]);
    const selectedStatus = useSignal<string>('');
    const selectedType = useSignal<string>('');
    const selectedYear = useSignal<string>('');

    const handleSearch = $(async () => {
        if (!searchQuery.value.trim() && selectedGenres.value.length === 0) return;

        isSearching.value = true;

        const params = new URLSearchParams();
        if (searchQuery.value.trim()) {
            params.set('q', searchQuery.value);
        }
        if (selectedGenres.value.length > 0) {
            params.set('genre', selectedGenres.value.join(','));
        }
        if (selectedStatus.value) {
            params.set('status', selectedStatus.value);
        }
        if (selectedType.value) {
            params.set('type', selectedType.value);
        }
        if (selectedYear.value) {
            params.set('year', selectedYear.value);
        }

        await nav(`/search?${params.toString()}`);
        isSearching.value = false;
    });

    const handleKeyDown = $((e: KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    const toggleGenre = $((genre: string) => {
        const current = selectedGenres.value;
        if (current.includes(genre)) {
            selectedGenres.value = current.filter(g => g !== genre);
        } else {
            selectedGenres.value = [...current, genre];
        }
    });

    const clearFilters = $(() => {
        selectedGenres.value = [];
        selectedStatus.value = '';
        selectedType.value = '';
        selectedYear.value = '';
    });

    const currentQuery = location.url.searchParams.get('q');
    const currentSort = location.url.searchParams.get('sort');
    const currentGenre = location.url.searchParams.get('genre');

    // Generate year options (last 20 years)
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 20 }, (_, i) => currentYear - i);

    return (
        <div class="container-page py-8">
            {/* Search Header */}
            <div class="mb-8">
                <h1 class="title-section flex items-center gap-3 mb-6">
                    <IconSearch class="w-6 h-6 text-accent" />
                    Search Manga
                </h1>

                {/* Search Input */}
                <div class="flex gap-3 max-w-2xl mb-4">
                    <div class="flex-1 relative">
                        <IconSearch class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search manga, manhwa, manhua..."
                            value={searchQuery.value}
                            onInput$={(e) => searchQuery.value = (e.target as HTMLInputElement).value}
                            onKeyDown$={handleKeyDown}
                            class="w-full pl-12 pr-4 py-3 bg-bg-elevated border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
                        />
                        {isSearching.value && (
                            <div class="absolute right-4 top-1/2 -translate-y-1/2">
                                <IconLoader class="w-5 h-5 text-accent" />
                            </div>
                        )}
                    </div>
                    <button
                        onClick$={() => showFilters.value = !showFilters.value}
                        class={`px-4 py-2 rounded-xl border transition-colors flex items-center gap-2 ${showFilters.value ? 'bg-accent text-white border-accent' : 'bg-bg-elevated border-border text-text-muted hover:text-text'}`}
                    >
                        <IconFilter class="w-4 h-4" />
                        Filters
                    </button>
                    <button
                        onClick$={handleSearch}
                        class="btn-primary px-6 flex items-center gap-2"
                    >
                        <IconSearch class="w-4 h-4" />
                        Search
                    </button>
                </div>

                {/* Advanced Filters */}
                {showFilters.value && (
                    <div class="card p-4 mb-4 space-y-4">
                        {/* Genres */}
                        <div>
                            <h4 class="text-sm font-medium text-text mb-2">Genres</h4>
                            <div class="flex flex-wrap gap-2">
                                {GENRES.map((genre) => (
                                    <button
                                        key={genre}
                                        onClick$={() => toggleGenre(genre)}
                                        class={`px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedGenres.value.includes(genre)
                                            ? 'bg-accent text-white'
                                            : 'bg-bg-secondary text-text-muted hover:text-text'
                                            }`}
                                    >
                                        {genre}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Status, Type, Year */}
                        <div class="flex flex-wrap gap-4">
                            <div class="flex-1 min-w-[150px]">
                                <label class="text-sm font-medium text-text mb-1 block">Status</label>
                                <select
                                    value={selectedStatus.value}
                                    onChange$={(e) => selectedStatus.value = (e.target as HTMLSelectElement).value}
                                    class="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text focus:outline-none focus:border-accent"
                                >
                                    <option value="">Any</option>
                                    {STATUSES.map((status) => (
                                        <option key={status} value={status.toLowerCase()}>{status}</option>
                                    ))}
                                </select>
                            </div>

                            <div class="flex-1 min-w-[150px]">
                                <label class="text-sm font-medium text-text mb-1 block">Type</label>
                                <select
                                    value={selectedType.value}
                                    onChange$={(e) => selectedType.value = (e.target as HTMLSelectElement).value}
                                    class="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text focus:outline-none focus:border-accent"
                                >
                                    <option value="">Any</option>
                                    {TYPES.map((type) => (
                                        <option key={type} value={type.toLowerCase()}>{type}</option>
                                    ))}
                                </select>
                            </div>

                            <div class="flex-1 min-w-[150px]">
                                <label class="text-sm font-medium text-text mb-1 block">Year</label>
                                <select
                                    value={selectedYear.value}
                                    onChange$={(e) => selectedYear.value = (e.target as HTMLSelectElement).value}
                                    class="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text focus:outline-none focus:border-accent"
                                >
                                    <option value="">Any</option>
                                    {years.map((year) => (
                                        <option key={year.toString()} value={year.toString()}>{year}</option>
                                    ))}
                                </select>
                            </div>

                            <div class="flex items-end">
                                <button
                                    onClick$={clearFilters}
                                    class="text-sm text-text-muted hover:text-accent px-3 py-2"
                                >
                                    Clear all
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Sort Tabs */}
            <div class="flex gap-4 mb-8 border-b border-border">
                <a
                    href="/search?sort=trending"
                    class={`pb-3 px-1 text-sm transition-colors border-b-2 flex items-center gap-2 ${!currentQuery && !currentGenre && (!currentSort || currentSort === 'trending')
                        ? 'text-accent border-accent'
                        : 'text-text-muted border-transparent hover:text-text'
                        }`}
                >
                    <IconTrendingUp class="w-4 h-4" />
                    Trending
                </a>
                <a
                    href="/search?sort=latest"
                    class={`pb-3 px-1 text-sm transition-colors border-b-2 flex items-center gap-2 ${!currentQuery && !currentGenre && currentSort === 'latest'
                        ? 'text-accent border-accent'
                        : 'text-text-muted border-transparent hover:text-text'
                        }`}
                >
                    <IconClock class="w-4 h-4" />
                    Latest
                </a>
                {currentQuery && (
                    <span class="pb-3 px-1 text-sm text-accent border-b-2 border-accent">
                        Results for "{currentQuery}"
                    </span>
                )}
                {currentGenre && !currentQuery && (
                    <span class="pb-3 px-1 text-sm text-accent border-b-2 border-accent">
                        Genre: {currentGenre}
                    </span>
                )}
            </div>

            {/* Results */}
            <MangaGrid items={results.value} />

            {/* No Results */}
            {(currentQuery || currentGenre) && results.value.length === 0 && (
                <div class="text-center py-12">
                    <IconSearch class="w-12 h-12 text-text-muted mx-auto mb-4" />
                    <p class="text-text-muted mb-2">No results found for "{currentQuery || currentGenre}"</p>
                    <p class="text-sm text-text-muted">Try a different search term or browse trending manga</p>
                </div>
            )}
        </div>
    );
});


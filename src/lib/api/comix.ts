// Comix.to API Client for Tsukino - Extended Version
// Primary source - REST API with full filter support

import type { Manga, Chapter, SearchResult } from '../types';

const COMIX_BASE = 'https://comix.to';

// Helper for Fetching
async function fetchAPI(path: string): Promise<any> {
    const url = `${COMIX_BASE}${path}`;
    const isServer = typeof window === 'undefined';

    try {
        const res = await fetch(url, {
            headers: isServer ? {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
            } : {},
        });
        if (!res.ok) throw new Error(`Comix API Error: ${res.status}`);
        return await res.json();
    } catch (e) {
        console.error(`Fetch Error ${url}:`, e);
        throw e;
    }
}

// Helper: Extract Hash ID
function extractHashId(id: string): string {
    return id.replace(/^comix-/, '').split('-')[0];
}

// ============================================
// FILTER CONSTANTS
// ============================================

export const SORT_OPTIONS = {
    TRENDING: 'views_7d',
    POPULAR: 'views_30d',
    LATEST: 'chapter_updated_at',
    NEWEST: 'created_at',
    TOP_RATED: 'rated_avg',
    MOST_FOLLOWED: 'follows_total',
    MOST_VIEWED: 'views_total',
    TITLE: 'title',
} as const;

export const GENRES = [
    { id: 6, name: 'Action' },
    { id: 7, name: 'Adventure' },
    { id: 9, name: 'Comedy' },
    { id: 11, name: 'Drama' },
    { id: 12, name: 'Fantasy' },
    { id: 14, name: 'Historical' },
    { id: 15, name: 'Horror' },
    { id: 16, name: 'Isekai' },
    { id: 44, name: 'Magic' },
    { id: 45, name: 'Martial Arts' },
    { id: 46, name: 'Mecha' },
    { id: 48, name: 'Mystery' },
    { id: 51, name: 'Psychological' },
    { id: 54, name: 'Romance' },
    { id: 56, name: 'Sci-Fi' },
    { id: 57, name: 'School Life' },
    { id: 58, name: 'Slice of Life' },
    { id: 59, name: 'Supernatural' },
    { id: 60, name: 'Sports' },
    { id: 63, name: 'Tragedy' },
];

export const TYPES = ['manga', 'manhwa', 'manhua', 'other'] as const;

export const STATUSES = [
    { value: 'releasing', label: 'Ongoing' },
    { value: 'finished', label: 'Completed' },
    { value: 'on_hiatus', label: 'Hiatus' },
    { value: 'discontinued', label: 'Dropped' },
];

export const DEMOGRAPHICS = [
    { id: 1, name: 'Shoujo' },
    { id: 2, name: 'Shounen' },
    { id: 3, name: 'Josei' },
    { id: 4, name: 'Seinen' },
];

// NSFW exclusion
const NSFW_IDS = [87264, 87266, 87265, 87268, 87267];

// ============================================
// MAPPERS
// ============================================

function mapManga(item: any): SearchResult {
    const hashId = item.hash_id || item.hid || String(item.id || item.manga_id);
    const slug = item.slug || '';

    let coverUrl = '';
    if (item.poster) coverUrl = item.poster.large || item.poster.medium || '';
    else if (item.md_covers?.[0]?.b2key) coverUrl = `https://meo.comick.pictures/${item.md_covers[0].b2key}`;
    else coverUrl = item.thumb_url || item.cover_url || '';

    const authors = (item.md_authors || []).map((a: any) => a.name || a.md_author?.name).filter(Boolean);

    return {
        id: `comix-${hashId}`,
        title: item.title || item.name || 'Unknown',
        cover: coverUrl,
        source: 'comix',
        latestChapter: item.last_chapter ? `Ch. ${item.last_chapter}` : undefined,
        status: item.status === 2 ? 'Completed' : 'Ongoing',
        authors,
        rating: item.bayesian_rating ? String(item.bayesian_rating.toFixed(1)) : undefined,
    };
}

function mapDetails(item: any): Manga {
    const base = mapManga(item);

    // Authors/artists are not in the main API response - will come from enrichment
    const authors: string[] = [];
    const artists: string[] = [];
    const genres: string[] = [];

    // Determine status - Comix.to uses string values
    let status = 'Unknown';
    if (item.status) {
        const s = String(item.status).toLowerCase();
        if (s === 'finished' || s === 'completed') status = 'Completed';
        else if (s === 'releasing' || s === 'ongoing') status = 'Ongoing';
        else if (s === 'on_hiatus' || s === 'hiatus') status = 'Hiatus';
        else if (s === 'discontinued' || s === 'dropped') status = 'Dropped';
        else status = item.status.charAt(0).toUpperCase() + item.status.slice(1);
    }

    // Determine type - capitalize first letter
    let type = 'Manga';
    if (item.type) {
        type = String(item.type).charAt(0).toUpperCase() + String(item.type).slice(1);
    } else if (item.original_language) {
        const lang = item.original_language.toLowerCase();
        type = lang === 'ko' ? 'Manhwa' : lang === 'zh' ? 'Manhua' : 'Manga';
    }

    // Get original language name
    let originalLanguage: string | undefined;
    if (item.original_language) {
        const lang = item.original_language.toLowerCase();
        originalLanguage = lang === 'ko' ? 'Korean' : lang === 'zh' ? 'Chinese' : lang === 'ja' ? 'Japanese' : item.original_language;
    }

    return {
        ...base,
        altTitles: item.alt_titles || [],
        synopsis: item.synopsis || item.desc || item.description || 'No description available.',
        authors,
        artists,
        status,
        genres,
        rating: item.rated_avg ? String(Number(item.rated_avg).toFixed(1)) : 'N/A',
        views: item.follows_total ? String(item.follows_total) : 'N/A',
        chapters: [],
        type,
        year: item.year,
        originalLanguage,
    };
}


function mapChapter(item: any): Chapter {
    const chapterId = item.chapter_id ? String(item.chapter_id) : (item.hid || item.id);
    const num = item.number || item.chap || '0';
    const chapterName = item.name || item.title || '';

    let date = 'Unknown';
    if (item.created_at) date = new Date(item.created_at * 1000).toLocaleDateString();

    return {
        id: chapterId,
        title: chapterName ? `Chapter ${num}: ${chapterName}` : `Chapter ${num}`,
        number: num,
        date,
        source: 'comix',
    };
}

// ============================================
// BROWSE INTERFACE
// ============================================

export interface BrowseFilters {
    sort?: keyof typeof SORT_OPTIONS | string;
    genres?: number[];
    excludeGenres?: number[];
    types?: string[];
    statuses?: string[];
    demographics?: number[];
    nsfw?: boolean;
    page?: number;
    limit?: number;
    query?: string;
}

// ============================================
// API FUNCTIONS
// ============================================

export async function searchManga(query: string): Promise<SearchResult[]> {
    try {
        const url = `/api/v2/manga?limit=24&keyword=${encodeURIComponent(query)}&order[relevance]=desc`;
        const data = await fetchAPI(url);
        return (data.result?.items || []).map(mapManga);
    } catch {
        return [];
    }
}

export async function getMangaDetails(id: string): Promise<Manga | null> {
    const hid = extractHashId(id);
    try {
        const data = await fetchAPI(`/api/v2/manga/${hid}`);
        if (!data.result) return null;
        const manga = mapDetails(data.result);

        // Get chapters with pagination
        const allChapters: any[] = [];
        const seenNumbers = new Set<string>();
        let page = 1;

        while (page <= 10) {
            const chapterData = await fetchAPI(`/api/v2/manga/${hid}/chapters?limit=100&page=${page}&lang=en`);
            const items = chapterData.result?.items || [];
            if (items.length === 0) break;

            for (const item of items) {
                const num = String(item.number ?? item.chap ?? '0');
                if (!seenNumbers.has(num)) {
                    seenNumbers.add(num);
                    allChapters.push(item);
                }
            }
            if (items.length < 100) break;
            page++;
        }

        allChapters.sort((a, b) => parseFloat(b.number ?? '0') - parseFloat(a.number ?? '0'));
        manga.chapters = allChapters.map(mapChapter);
        return manga;
    } catch (e) {
        console.error('Comix Details Error', e);
        return null;
    }
}

export async function getChapterImages(chapterId: string): Promise<string[]> {
    const cleanId = chapterId.replace(/^comix-/, '');
    try {
        const data = await fetchAPI(`/api/v2/chapters/${cleanId}`);
        const chapter = data.result;
        if (!chapter) return [];

        if (chapter.images?.length) {
            return chapter.images.map((img: any) => typeof img === 'string' ? img : img.url).filter(Boolean);
        }
        if (chapter.md_images?.length) {
            return chapter.md_images.map((img: any) => `https://meo.comick.pictures/${img.b2key}`).filter(Boolean);
        }
        return [];
    } catch {
        return [];
    }
}

// Full filter browse
export async function browse(filters: BrowseFilters = {}): Promise<SearchResult[]> {
    try {
        const params: string[] = [];

        // Limit
        params.push(`limit=${filters.limit || 24}`);

        // Page
        if (filters.page) params.push(`page=${filters.page}`);

        // Sort order
        const sortKey = filters.sort || SORT_OPTIONS.POPULAR;
        params.push(`order[${sortKey}]=desc`);

        // Search query
        if (filters.query) {
            params.push(`keyword=${encodeURIComponent(filters.query)}`);
        }

        // Types filter
        if (filters.types?.length) {
            filters.types.forEach(t => params.push(`types[]=${t}`));
        }

        // Genres include
        if (filters.genres?.length) {
            filters.genres.forEach(g => params.push(`genres[]=${g}`));
        }

        // Genres exclude
        if (filters.excludeGenres?.length) {
            filters.excludeGenres.forEach(g => params.push(`genres[]=-${g}`));
        }

        // NSFW handling - exclude by default
        if (!filters.nsfw) {
            NSFW_IDS.forEach(id => params.push(`genres[]=-${id}`));
        }

        // Statuses filter
        if (filters.statuses?.length) {
            filters.statuses.forEach(s => params.push(`statuses[]=${s}`));
        }

        // Demographics filter
        if (filters.demographics?.length) {
            filters.demographics.forEach(d => params.push(`demographics[]=${d}`));
        }

        const data = await fetchAPI(`/api/v2/manga?${params.join('&')}`);
        return (data.result?.items || []).map(mapManga);
    } catch {
        return [];
    }
}

// Convenience functions
export const getTrending = () => browse({ sort: SORT_OPTIONS.TRENDING });
export const getLatest = () => browse({ sort: SORT_OPTIONS.LATEST });
export const getPopular = () => browse({ sort: SORT_OPTIONS.POPULAR });
export const getTopRated = () => browse({ sort: SORT_OPTIONS.TOP_RATED });
export const getMostFollowed = () => browse({ sort: SORT_OPTIONS.MOST_FOLLOWED });
export const getNewest = () => browse({ sort: SORT_OPTIONS.NEWEST });

// Filter by type
export const getManga = () => browse({ types: ['manga'], sort: SORT_OPTIONS.POPULAR });
export const getManhwa = () => browse({ types: ['manhwa'], sort: SORT_OPTIONS.POPULAR });
export const getManhua = () => browse({ types: ['manhua'], sort: SORT_OPTIONS.POPULAR });

// Filter by genre
export const getByGenre = (genreId: number) => browse({ genres: [genreId], sort: SORT_OPTIONS.POPULAR });

// Filter by status
export const getOngoing = () => browse({ statuses: ['releasing'], sort: SORT_OPTIONS.LATEST });
export const getCompleted = () => browse({ statuses: ['finished'], sort: SORT_OPTIONS.POPULAR });

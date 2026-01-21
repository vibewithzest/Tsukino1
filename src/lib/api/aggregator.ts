// Multi-Source API Aggregator for Tsukino
// Combines Comix (primary) + Atsumaru (secondary) + MangaDex + Kagane (metadata)

import type { Manga, Chapter, SearchResult, SourceName } from '../types';
import * as comix from './comix';
import * as atsumaru from './atsumaru';
import * as mangadex from './mangadex';
import * as kagane from './kagane';

interface Source {
    name: SourceName;
    priority: number;
    searchManga: (query: string) => Promise<SearchResult[]>;
    getMangaDetails: (id: string) => Promise<Manga | null>;
    getChapterImages: (mangaId: string, chapterId: string) => Promise<string[]>;
    getTrending: () => Promise<SearchResult[]>;
    getLatest: () => Promise<SearchResult[]>;
}

const sources: Source[] = [
    {
        name: 'comix',
        priority: 1,
        searchManga: comix.searchManga,
        getMangaDetails: comix.getMangaDetails,
        getChapterImages: (_, chapterId) => comix.getChapterImages(chapterId),
        getTrending: comix.getTrending,
        getLatest: comix.getLatest,
    },
    {
        name: 'atsumaru',
        priority: 2,
        searchManga: atsumaru.searchManga,
        getMangaDetails: atsumaru.getMangaDetails,
        getChapterImages: atsumaru.getChapterImages,
        getTrending: atsumaru.getTrending,
        getLatest: atsumaru.getLatest,
    },
];

// Helper: timeout wrapper
async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), ms)
    );
    return Promise.race([promise, timeout]);
}

// Determine source from ID prefix
function getSourceFromId(id: string): SourceName {
    if (id.startsWith('comix-')) return 'comix';
    if (id.startsWith('atsumaru-')) return 'atsumaru';
    if (id.startsWith('wc-')) return 'weebcentral';
    if (id.startsWith('mangadex-')) return 'mangadex';
    if (id.startsWith('kagane-')) return 'kagane';
    return 'comix';
}

// ============================================
// METADATA ENRICHMENT (MangaDex + Kagane)
// ============================================

async function enrichWithMetadata(manga: Manga): Promise<Manga> {
    // Skip if we already have rich data
    if (manga.synopsis && manga.synopsis.length > 200 && manga.genres.length > 5) {
        return manga;
    }

    // Try Kagane first (more detailed)
    try {
        const kaganeMetadata = await withTimeout(kagane.getMetadata(manga.title), 3000);
        if (kaganeMetadata) {
            manga = mergeMetadata(manga, kaganeMetadata);
            // If we got good data from Kagane, skip MangaDex
            if (manga.synopsis && manga.synopsis.length > 150) {
                return manga;
            }
        }
    } catch {
        // Continue to MangaDex fallback
    }

    // Try MangaDex fallback
    try {
        const mdId = await withTimeout(mangadex.findMangaDexId(manga.title), 3000);
        if (mdId) {
            const mdMetadata = await withTimeout(mangadex.getMangaMetadata(`mangadex-${mdId}`), 3000);
            if (mdMetadata) {
                manga = mergeMetadata(manga, mdMetadata);
            }
        }
    } catch {
        // Return whatever we have
    }

    return manga;
}

function mergeMetadata(original: Manga, metadata: Partial<Manga>): Manga {
    return {
        ...original,
        synopsis: metadata.synopsis && metadata.synopsis.length > (original.synopsis?.length || 0)
            ? metadata.synopsis
            : original.synopsis,
        genres: metadata.genres && metadata.genres.length > original.genres.length
            ? metadata.genres
            : original.genres,
        authors: metadata.authors && metadata.authors.length > 0
            ? metadata.authors
            : original.authors,
        artists: metadata.artists && metadata.artists.length > 0
            ? metadata.artists
            : original.artists,
        altTitles: metadata.altTitles && metadata.altTitles.length > 0
            ? metadata.altTitles
            : original.altTitles,
        rating: metadata.rating && metadata.rating !== 'N/A'
            ? metadata.rating
            : original.rating,
        status: metadata.status && metadata.status !== 'Unknown'
            ? metadata.status
            : original.status,
        // Additional enriched fields from Kagane/MangaDex
        demographics: metadata.demographics || original.demographics,
        themes: metadata.themes && metadata.themes.length > 0
            ? metadata.themes
            : original.themes,
        type: metadata.type || original.type,
        year: metadata.year || original.year,
        originalLanguage: metadata.originalLanguage || original.originalLanguage,
        externalLinks: metadata.externalLinks || original.externalLinks,
    };
}

// ============================================
// AGGREGATED FUNCTIONS
// ============================================

export async function getTrending(): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    const seen = new Set<string>();

    const promises = sources.map(async (source) => {
        try {
            const items = await withTimeout(source.getTrending(), 5000);
            return { source: source.name, items };
        } catch {
            return { source: source.name, items: [] };
        }
    });

    const responses = await Promise.all(promises);

    for (const { items } of responses) {
        for (const item of items) {
            const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (!seen.has(key)) {
                seen.add(key);
                results.push(item);
            }
        }
    }

    return results.slice(0, 24);
}

export async function getLatest(): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    const seen = new Set<string>();

    const promises = sources.map(async (source) => {
        try {
            const items = await withTimeout(source.getLatest(), 5000);
            return { source: source.name, items };
        } catch {
            return { source: source.name, items: [] };
        }
    });

    const responses = await Promise.all(promises);

    for (const { items } of responses) {
        for (const item of items) {
            const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (!seen.has(key)) {
                seen.add(key);
                results.push(item);
            }
        }
    }

    return results.slice(0, 24);
}

export async function searchManga(query: string): Promise<SearchResult[]> {
    for (const source of sources) {
        try {
            const results = await withTimeout(source.searchManga(query), 5000);
            if (results.length > 0) return results;
        } catch {
            continue;
        }
    }
    return [];
}

export async function getMangaDetails(id: string): Promise<Manga | null> {
    const sourceName = getSourceFromId(id);

    // Handle Kagane IDs directly
    if (sourceName === 'kagane') {
        try {
            const manga = await kagane.getMangaDetails(id);
            return manga;
        } catch {
            return null;
        }
    }

    const source = sources.find(s => s.name === sourceName);

    let manga: Manga | null = null;

    if (source) {
        try {
            manga = await source.getMangaDetails(id);
        } catch {
            // Fallback to other sources
        }
    }

    // Try all sources if primary failed
    if (!manga) {
        for (const s of sources) {
            try {
                manga = await s.getMangaDetails(id);
                if (manga) break;
            } catch {
                continue;
            }
        }
    }

    // Enrich with metadata from Kagane + MangaDex
    if (manga) {
        return await enrichWithMetadata(manga);
    }

    return null;
}

export async function getChapterImages(mangaId: string, chapterId: string): Promise<string[]> {
    const sourceName = getSourceFromId(mangaId);

    // Handle Kagane IDs
    if (sourceName === 'kagane') {
        try {
            return await kagane.getChapterImages(mangaId, chapterId);
        } catch {
            // Fall through
        }
    }

    const source = sources.find(s => s.name === sourceName);

    if (source) {
        try {
            return await source.getChapterImages(mangaId, chapterId);
        } catch {
            // Fallback
        }
    }

    for (const s of sources) {
        try {
            const images = await s.getChapterImages(mangaId, chapterId);
            if (images.length > 0) return images;
        } catch {
            continue;
        }
    }
    return [];
}

// ============================================
// BROWSE WITH FILTERS (Comix.to extended)
// ============================================

export async function browse(filters: comix.BrowseFilters = {}): Promise<SearchResult[]> {
    return comix.browse(filters);
}

// Re-export filter constants
export { SORT_OPTIONS, GENRES, TYPES, STATUSES, DEMOGRAPHICS } from './comix';

// Convenience exports (Comix.to)
export const getTopRated = comix.getTopRated;
export const getMostFollowed = comix.getMostFollowed;
export const getNewest = comix.getNewest;
export const getManga = comix.getManga;
export const getManhwa = comix.getManhwa;
export const getManhua = comix.getManhua;
export const getByGenre = comix.getByGenre;
export const getOngoing = comix.getOngoing;
export const getCompleted = comix.getCompleted;

// Metadata helpers
export const getExternalLinks = mangadex.getExternalLinks;
export const getKaganeMetadata = kagane.getMetadata;
export const getKaganeSources = kagane.getSources;
export { KAGANE_SOURCES } from './kagane';

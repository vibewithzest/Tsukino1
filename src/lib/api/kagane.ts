// Kagane.org API Client - Rich Metadata Source
// Base API: https://api.kagane.org/api/v1/
// Features: Multi-source aggregation, detailed metadata, scanlation tracking

import type { SearchResult, Manga, Chapter } from '../types';

const KAGANE_API = 'https://api.kagane.org/api/v1';

async function fetchKagane(path: string): Promise<any> {
    try {
        const res = await fetch(`${KAGANE_API}${path}`, {
            headers: {
                'Accept': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        });
        if (!res.ok) throw new Error(`Kagane Error: ${res.status}`);
        return await res.json();
    } catch (e) {
        console.error(`Kagane fetch error ${path}:`, e);
        throw e;
    }
}

// ============================================
// SEARCH (page is 0-indexed!)
// ============================================

export async function searchManga(query: string, page = 0, size = 24): Promise<SearchResult[]> {
    try {
        const data = await fetchKagane(`/search?page=${page}&size=${size}&name=${encodeURIComponent(query)}&scanlations=true`);
        return (data.content || data.data || data || []).map(mapSearchResult);
    } catch {
        return [];
    }
}

// ============================================
// SERIES DETAILS
// ============================================

export interface KaganeSeriesDetails {
    id?: string;
    title?: string;
    source?: string;
    status?: string;
    authors?: string[];
    artists?: string[];
    genres?: string[];
    tags?: string[];
    themes?: string[];
    summary?: string;
    description?: string;
    demographic?: string;
    type?: string;
    format?: string;
    originalLanguage?: string;
    year?: number;
    rating?: number;
    views?: number;
    follows?: number;
    altTitles?: string[];
    aliases?: string[];
    links?: Record<string, string>;
    chapters?: any[];
}

export async function getSeriesDetails(seriesId: string): Promise<KaganeSeriesDetails | null> {
    const cleanId = seriesId.replace(/^kagane-/, '');
    try {
        const data = await fetchKagane(`/series/${cleanId}`);
        return data;
    } catch {
        return null;
    }
}

// Get chapters/books list
export async function getBooks(seriesId: string): Promise<any[]> {
    const cleanId = seriesId.replace(/^kagane-/, '');
    try {
        const data = await fetchKagane(`/books/${cleanId}`);
        return Array.isArray(data) ? data : (data.content || data.data || []);
    } catch {
        return [];
    }
}

// Get formatted manga details
export async function getMangaDetails(seriesId: string): Promise<Manga | null> {
    const cleanId = seriesId.replace(/^kagane-/, '');

    // Fetch series info and books in parallel
    const [details, books] = await Promise.all([
        getSeriesDetails(seriesId),
        getBooks(seriesId)
    ]);

    if (!details) return null;

    return {
        id: `kagane-${cleanId}`,
        title: details.title || 'Unknown',
        altTitles: details.altTitles || details.aliases || [],
        cover: `${KAGANE_API}/series/${cleanId}/thumbnail`,
        synopsis: details.summary || details.description || '',
        authors: details.authors || [],
        artists: details.artists || [],
        status: details.status || 'Unknown',
        genres: details.genres || details.tags || [],
        rating: details.rating?.toString() || 'N/A',
        views: details.views?.toString() || details.follows?.toString() || 'N/A',
        chapters: books.map((ch: any) => mapChapter(ch, cleanId)),
        type: details.type || details.format || 'Manga',
        source: 'kagane',
        demographics: details.demographic,
        themes: details.themes || [],
        originalLanguage: details.originalLanguage,
        year: details.year,
        externalLinks: details.links,
    };
}

// ============================================
// METADATA ENRICHMENT
// ============================================

export async function getMetadata(title: string): Promise<Partial<Manga> | null> {
    try {
        const results = await searchManga(title, 0, 5);
        if (!results.length) return null;

        // Find best match
        const normalizedTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '');
        const match = results.find(r =>
            r.title.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedTitle
        ) || results[0];

        const seriesId = match.id.replace('kagane-', '');
        const details = await getSeriesDetails(seriesId);
        if (!details) return null;

        return {
            synopsis: details.summary || details.description,
            authors: details.authors,
            artists: details.artists,
            genres: details.genres || details.tags,
            rating: details.rating?.toString(),
            status: details.status,
            altTitles: details.altTitles || details.aliases,
            demographics: details.demographic,
            themes: details.themes,
            originalLanguage: details.originalLanguage,
            year: details.year,
            type: details.type || details.format,
            externalLinks: details.links,
        };
    } catch {
        return null;
    }
}

// Get available scanlation sources for a series
export async function getSources(seriesId: string): Promise<{ name: string; url?: string }[]> {
    const details = await getSeriesDetails(seriesId);
    if (!details?.source) return [];
    return [{ name: details.source }];
}

// ============================================
// CHAPTER IMAGES
// ============================================

export async function getChapterImages(seriesId: string, chapterId: string): Promise<string[]> {
    const cleanSeriesId = seriesId.replace(/^kagane-/, '');
    const cleanChapterId = chapterId.replace(/^kagane-/, '');

    try {
        // Get the file list for the chapter
        const fileList = await fetchKagane(`/books/${cleanSeriesId}/file/${cleanChapterId}`);

        if (!fileList?.images?.length && !fileList?.files?.length && !Array.isArray(fileList)) {
            return [];
        }

        const images = fileList.images || fileList.files || fileList || [];

        return images.map((img: any) => {
            if (typeof img === 'string') {
                if (img.startsWith('http')) return img;
                return `https://ayanami.kagane.org/api/v1/books/${cleanSeriesId}/${cleanChapterId}/${img}`;
            }
            return img.url || img.src || '';
        }).filter(Boolean);
    } catch {
        return [];
    }
}

// ============================================
// BROWSE / TRENDING
// ============================================

export async function getTrending(page = 0, size = 24): Promise<SearchResult[]> {
    try {
        // Kagane uses avgViews for trending
        const data = await fetchKagane(`/search?page=${page}&size=${size}&sort=avgViews&direction=desc&scanlations=true`);
        return (data.content || data.data || data || []).map(mapSearchResult);
    } catch {
        return [];
    }
}

export async function getLatest(page = 0, size = 24): Promise<SearchResult[]> {
    try {
        const data = await fetchKagane(`/search?page=${page}&size=${size}&sort=lastUpdated&direction=desc&scanlations=true`);
        return (data.content || data.data || data || []).map(mapSearchResult);
    } catch {
        return [];
    }
}

// Browse with filters
export interface KaganeBrowseFilters {
    page?: number;
    size?: number;
    sort?: 'avgViews' | 'lastUpdated' | 'rating' | 'follows' | 'title';
    direction?: 'asc' | 'desc';
    format?: string;
    genres?: string[];
    sources?: string[];
    status?: string;
}

export async function browse(filters: KaganeBrowseFilters = {}): Promise<SearchResult[]> {
    try {
        const params = new URLSearchParams();
        params.set('page', String(filters.page || 0));
        params.set('size', String(filters.size || 24));
        params.set('sort', filters.sort || 'avgViews');
        params.set('direction', filters.direction || 'desc');
        params.set('scanlations', 'true');

        if (filters.format) params.set('format', filters.format);
        if (filters.status) params.set('status', filters.status);
        if (filters.genres?.length) {
            filters.genres.forEach(g => params.append('genres', g));
        }
        if (filters.sources?.length) {
            filters.sources.forEach(s => params.append('sources', s));
        }

        const data = await fetchKagane(`/search?${params.toString()}`);
        return (data.content || data.data || data || []).map(mapSearchResult);
    } catch {
        return [];
    }
}

// ============================================
// KNOWN SCANLATION SOURCES
// ============================================

export const KAGANE_SOURCES = [
    'Asura Scans', 'BookLive', 'Comikey', 'Crunchyroll', 'Dark Horse Comics',
    'Day Comics', 'Digital Manga', 'Diva Scans', 'Drake Scans', 'EZ Manga',
    'FAKKU', 'Flame Comics', 'Grim Scans', 'Hive Toons', 'INKR Comics',
    'Irodori Comics', 'J-Novel Club', 'K MANGA', 'Kaiscans Scan', 'Kana',
    'Komiscans', 'Kodama Tales', 'Kodansha Comics', 'Kodoku Studio',
    'LHTranslation', 'Lezhín', 'Luna Toons', 'Madara Scans', 'Manga UP!',
    'MangaDex', 'Manhuaus', 'Manta', 'MediBang', 'Myth Toons', 'Necro Scans',
    'Number Nine', 'Nyx Scans', 'Omega Scans', 'One Peace Books', 'Others',
    'Paradise Scans', 'Philia Scans', 'Pocket Comics', 'Ponent Mon', 'QI Scans',
    'Reset Scans', 'Rizz Fables', 'Rokan Comics', 'Seven Seas Entertainment',
    'Shueisha', 'Siren Scans', 'Square Enix Manga', 'StoneScape', 'TOKYOPOP',
    'Tapas', 'Tappytoon', 'Temple Scan', 'The Blank', 'Thunderscans',
    'Titan Manga', 'Toomics', 'UDON Entertainment', 'VAST Visual', 'VIZ Media',
    'Vadir Scans', 'Vortex Scans', 'Webcomics', 'Webtoon', 'Witch Scans', 'Yen Press'
];

// ============================================
// MAPPERS
// ============================================

function mapSearchResult(item: any): SearchResult {
    const id = item.id || item.seriesId || item.slug;
    return {
        id: `kagane-${id}`,
        title: item.title || item.name || 'Unknown',
        cover: item.thumbnail || item.cover || `${KAGANE_API}/series/${id}/thumbnail`,
        source: 'kagane',
        latestChapter: item.latestChapter || item.lastChapter,
        status: item.status,
        authors: item.authors,
        rating: item.rating?.toString(),
        type: item.format || item.type,
    };
}

function mapChapter(ch: any, seriesId: string): Chapter {
    return {
        id: `kagane-${ch.id || ch.bookId}`,
        title: ch.title || `Chapter ${ch.number || ch.chapter || ch.episode || '?'}`,
        number: String(ch.number || ch.chapter || ch.episode || '0'),
        date: ch.date || ch.releaseDate || ch.createdAt || 'Unknown',
        source: 'kagane',
        mangaId: `kagane-${seriesId}`,
    };
}

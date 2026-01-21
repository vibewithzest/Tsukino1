// Types for Tsukino manga reader

export interface Manga {
    id: string;
    title: string;
    altTitles: string[];
    cover: string;
    synopsis: string;
    authors: string[];
    artists: string[];
    status: string;
    genres: string[];
    rating: string;
    views: string;
    chapters: Chapter[];
    source?: SourceName;
    type?: 'Manga' | 'Manhwa' | 'Manhua' | 'Other' | string;
    demographics?: string;
    themes?: string[];
    originalLanguage?: string;
    year?: number;
    externalLinks?: Record<string, string>;
    sources?: ScanlationSource[];
}

export interface Chapter {
    id: string;
    title: string;
    number: string;
    date: string;
    source?: SourceName;
    mangaId?: string;
    scanlator?: string;
    views?: number;
}

export interface SearchResult {
    id: string;
    title: string;
    cover: string;
    source: SourceName;
    latestChapter?: string;
    status?: string;
    authors?: string[];
    rating?: string;
    type?: string;
    views?: number;
}

export interface SearchFilters {
    query?: string;
    genres?: number[];
    types?: string[];
    statuses?: string[];
    sort?: string;
    page?: number;
    limit?: number;
    sources?: string[]; // Scanlation sources (Kagane)
}

export interface ScanlationSource {
    name: string;
    url?: string;
    chapters?: number;
}

export type SourceName = 'comix' | 'atsumaru' | 'weebcentral' | 'mangadex' | 'kagane';

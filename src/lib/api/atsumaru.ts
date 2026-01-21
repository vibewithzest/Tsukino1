// Atsumaru API Client for Tsukino
// Secondary source - Clean REST API

import axios from 'axios';
import type { Manga, Chapter, SearchResult } from '../types';

const ATSUMARU_BASE = 'https://atsu.moe';

const isServer = typeof window === 'undefined';
const HEADERS = isServer ? {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Origin': 'https://atsu.moe',
    'Referer': 'https://atsu.moe/',
} : {};

async function fetchJson<T>(url: string): Promise<T> {
    const response = await axios.get(url, { headers: HEADERS, timeout: 5000 });
    return response.data;
}

function buildImageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    if (path.startsWith('/static/')) return `${ATSUMARU_BASE}${path}`;
    if (path.startsWith('static/')) return `${ATSUMARU_BASE}/${path}`;
    return `${ATSUMARU_BASE}/static/${path}`;
}

export async function getTrending(page = 0): Promise<SearchResult[]> {
    const url = `${ATSUMARU_BASE}/api/infinite/trending?page=${page}&types=Manga,Manwha,Manhua,OEL`;
    const data = await fetchJson<{ items: any[] }>(url);
    return data.items.map(item => ({
        id: `atsumaru-${item.id}`,
        title: item.englishTitle || item.title,
        cover: buildImageUrl(item.image || item.poster || ''),
        source: 'atsumaru',
    }));
}

export async function getLatest(page = 0): Promise<SearchResult[]> {
    const url = `${ATSUMARU_BASE}/api/infinite/recentlyUpdated?page=${page}&types=Manga,Manwha,Manhua,OEL`;
    const data = await fetchJson<{ items: any[] }>(url);
    return data.items.map(item => ({
        id: `atsumaru-${item.id}`,
        title: item.englishTitle || item.title,
        cover: buildImageUrl(item.image || item.poster || ''),
        source: 'atsumaru',
    }));
}

export async function searchManga(query: string, page = 1): Promise<SearchResult[]> {
    const params = new URLSearchParams({
        q: query,
        query_by: 'title,englishTitle,otherNames',
        include_fields: 'id,title,englishTitle,poster,image',
        limit: '24',
        page: page.toString(),
    });
    const url = `${ATSUMARU_BASE}/collections/manga/documents/search?${params}`;

    try {
        const data = await fetchJson<{ hits: any[] }>(url);
        return data.hits.map(hit => ({
            id: `atsumaru-${hit.document.id}`,
            title: hit.document.englishTitle || hit.document.title,
            cover: buildImageUrl(hit.document.poster || hit.document.image || ''),
            source: 'atsumaru',
        }));
    } catch {
        return [];
    }
}

export async function getMangaDetails(mangaId: string): Promise<Manga | null> {
    const id = mangaId.replace('atsumaru-', '');

    try {
        const data = await fetchJson<{ mangaPage: any }>(`${ATSUMARU_BASE}/api/manga/page?id=${id}`);
        const manga = data.mangaPage;
        if (!manga) return null;

        const chapters = await getChapters(id);
        const poster = typeof manga.poster === 'object' ? manga.poster.image : manga.poster;

        return {
            id: `atsumaru-${manga.id}`,
            title: manga.englishTitle || manga.title,
            altTitles: manga.otherNames || [],
            cover: buildImageUrl(poster || ''),
            synopsis: manga.synopsis || '',
            authors: manga.authors?.map((a: any) => a.name).filter(Boolean) || [],
            artists: [],
            status: manga.status || 'Unknown',
            genres: manga.tags?.map((t: any) => t.name).filter(Boolean) || [],
            rating: 'N/A',
            views: 'N/A',
            chapters,
        };
    } catch {
        return null;
    }
}

export async function getChapters(mangaId: string, page = 0): Promise<Chapter[]> {
    const id = mangaId.replace('atsumaru-', '');
    const url = `${ATSUMARU_BASE}/api/manga/chapters?id=${id}&filter=all&sort=desc&page=${page}`;

    try {
        const data = await fetchJson<{ chapters: any[]; pages: number; page: number }>(url);
        const chapters: Chapter[] = data.chapters.map(ch => ({
            id: ch.id,
            title: ch.title || `Chapter ${ch.number}`,
            number: ch.number?.toString(),
            date: ch.date || 'Unknown',
            source: 'atsumaru',
            mangaId: id,
        }));

        if (data.page < data.pages - 1 && page < 10) {
            const more = await getChapters(mangaId, page + 1);
            return [...chapters, ...more];
        }
        return chapters;
    } catch {
        return [];
    }
}

export async function getChapterImages(mangaId: string, chapterId: string): Promise<string[]> {
    const id = mangaId.replace('atsumaru-', '');
    const url = `${ATSUMARU_BASE}/api/read/chapter?mangaId=${id}&chapterId=${chapterId}`;

    try {
        const data = await fetchJson<{ readChapter: { pages: any[] } }>(url);
        if (!data.readChapter?.pages) return [];
        return data.readChapter.pages.map(p =>
            p.image.startsWith('http') ? p.image : `${ATSUMARU_BASE}${p.image}`
        );
    } catch {
        return [];
    }
}

export const browse = (filters: { sort?: string; page?: number } = {}) =>
    filters.sort === 'latest' ? getLatest(filters.page) : getTrending(filters.page);

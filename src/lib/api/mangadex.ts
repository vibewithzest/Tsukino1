// MangaDex API Client - METADATA ENRICHMENT
// Used for enhanced descriptions, genres, and external links

import type { Manga, SearchResult } from '../types';

const MANGADEX_API = 'https://api.mangadex.org';

function getCoverUrl(mangaId: string, filename: string): string {
    return `https://uploads.mangadex.org/covers/${mangaId}/${filename}`;
}

// Search by title to find matching manga
export async function searchManga(query: string, limit = 10): Promise<SearchResult[]> {
    try {
        const params = new URLSearchParams({
            title: query,
            limit: String(limit),
            'includes[]': 'cover_art',
            'order[relevance]': 'desc',
        });

        const res = await fetch(`${MANGADEX_API}/manga?${params}`);
        if (!res.ok) return [];
        const data = await res.json();

        return data.data.map((manga: any) => {
            const title = manga.attributes.title.en || Object.values(manga.attributes.title)[0] || 'Unknown';
            const coverRel = manga.relationships.find((r: any) => r.type === 'cover_art');
            const coverFile = coverRel?.attributes?.fileName;
            const cover = coverFile ? getCoverUrl(manga.id, coverFile) : '';

            return {
                id: `mangadex-${manga.id}`,
                title,
                cover,
                source: 'mangadex',
            };
        });
    } catch {
        return [];
    }
}

// Get metadata for enrichment
export async function getMangaMetadata(mangaId: string): Promise<Partial<Manga> | null> {
    const id = mangaId.replace('mangadex-', '');

    try {
        const params = new URLSearchParams({
            'includes[]': ['cover_art', 'author', 'artist'].join(','),
        });

        const res = await fetch(`${MANGADEX_API}/manga/${id}?${params}`);
        if (!res.ok) return null;
        const data = await res.json();

        const manga = data.data;
        const attrs = manga.attributes;

        // Cover
        const coverRel = manga.relationships.find((r: any) => r.type === 'cover_art');
        const coverFile = coverRel?.attributes?.fileName;
        const cover = coverFile ? getCoverUrl(id, coverFile) : '';

        // Authors / Artists
        const authors = manga.relationships
            .filter((r: any) => r.type === 'author')
            .map((r: any) => r.attributes?.name)
            .filter(Boolean);

        const artists = manga.relationships
            .filter((r: any) => r.type === 'artist')
            .map((r: any) => r.attributes?.name)
            .filter(Boolean);

        // Genres from tags
        const genres = attrs.tags
            ?.map((t: any) => t.attributes?.name?.en)
            .filter(Boolean) || [];

        return {
            id: `mangadex-${id}`,
            title: attrs.title.en || Object.values(attrs.title)[0] || 'Unknown',
            altTitles: attrs.altTitles?.map((t: any) => Object.values(t)[0]) || [],
            cover,
            synopsis: attrs.description?.en || Object.values(attrs.description || {})[0] || '',
            authors,
            artists,
            status: attrs.status || 'Unknown',
            genres,
            rating: attrs.rating?.average?.toString() || 'N/A',
            views: 'N/A',
        };
    } catch {
        return null;
    }
}

// Get external links (MAL, AniList, etc.)
export async function getExternalLinks(mangaId: string): Promise<Record<string, string>> {
    const id = mangaId.replace('mangadex-', '');

    try {
        const res = await fetch(`${MANGADEX_API}/manga/${id}`);
        if (!res.ok) return {};
        const data = await res.json();
        const links = data.data.attributes.links || {};

        return {
            mal: links.mal ? `https://myanimelist.net/manga/${links.mal}` : '',
            anilist: links.al ? `https://anilist.co/manga/${links.al}` : '',
            mangaupdates: links.mu ? `https://www.mangaupdates.com/series.html?id=${links.mu}` : '',
            official: links.engtl || links.raw || '',
        };
    } catch {
        return {};
    }
}

// Search MangaDex by title to find matching ID (for enrichment)
export async function findMangaDexId(title: string): Promise<string | null> {
    try {
        const results = await searchManga(title, 1);
        if (results.length > 0) {
            return results[0].id.replace('mangadex-', '');
        }
        return null;
    } catch {
        return null;
    }
}

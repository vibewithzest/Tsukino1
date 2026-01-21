// Upstash Redis Cache - Serverless caching for manga data
// Fast edge caching to reduce API calls and improve performance

import { Redis } from '@upstash/redis';

// Create Redis client (uses env variables)
let redis: Redis | null = null;

export function getRedis(): Redis | null {
    if (!redis) {
        const url = process.env.UPSTASH_REDIS_REST_URL || import.meta.env.UPSTASH_REDIS_REST_URL;
        const token = process.env.UPSTASH_REDIS_REST_TOKEN || import.meta.env.UPSTASH_REDIS_REST_TOKEN;

        if (!url || !token) {
            console.warn('⚠️ Upstash Redis not configured. Caching disabled.');
            return null;
        }

        redis = new Redis({ url, token });
    }
    return redis;
}

// Cache TTL values (in seconds)
const TTL = {
    MANGA_DETAILS: 300,      // 5 minutes
    MANGA_CHAPTERS: 300,     // 5 minutes
    SEARCH_RESULTS: 60,      // 1 minute
    TRENDING: 180,           // 3 minutes
    GENRE_LIST: 3600,        // 1 hour
};

// ========== Cache Helpers ==========

export async function getCached<T>(key: string): Promise<T | null> {
    const redis = getRedis();
    if (!redis) return null;

    try {
        const data = await redis.get<T>(key);
        return data;
    } catch (error) {
        console.error('Redis get error:', error);
        return null;
    }
}

export async function setCache<T>(key: string, data: T, ttl: number): Promise<void> {
    const redis = getRedis();
    if (!redis) return;

    try {
        await redis.setex(key, ttl, data);
    } catch (error) {
        console.error('Redis set error:', error);
    }
}

export async function invalidateCache(pattern: string): Promise<void> {
    const redis = getRedis();
    if (!redis) return;

    try {
        const keys = await redis.keys(pattern);
        if (keys.length > 0) {
            await redis.del(...keys);
        }
    } catch (error) {
        console.error('Redis invalidate error:', error);
    }
}

// ========== Manga Caching ==========

export async function getCachedMangaDetails(id: string) {
    return getCached<any>(`manga:${id}`);
}

export async function cacheMangaDetails(id: string, data: any) {
    return setCache(`manga:${id}`, data, TTL.MANGA_DETAILS);
}

export async function getCachedChapters(mangaId: string) {
    return getCached<any[]>(`chapters:${mangaId}`);
}

export async function cacheChapters(mangaId: string, data: any[]) {
    return setCache(`chapters:${mangaId}`, data, TTL.MANGA_CHAPTERS);
}

export async function getCachedSearch(query: string, page: number) {
    const key = `search:${query.toLowerCase()}:${page}`;
    return getCached<any[]>(key);
}

export async function cacheSearch(query: string, page: number, data: any[]) {
    const key = `search:${query.toLowerCase()}:${page}`;
    return setCache(key, data, TTL.SEARCH_RESULTS);
}

export async function getCachedTrending(type?: string) {
    const key = type ? `trending:${type}` : 'trending:all';
    return getCached<any[]>(key);
}

export async function cacheTrending(data: any[], type?: string) {
    const key = type ? `trending:${type}` : 'trending:all';
    return setCache(key, data, TTL.TRENDING);
}

// ========== Cached API Wrapper ==========

export async function withCache<T>(
    key: string,
    ttl: number,
    fetcher: () => Promise<T>
): Promise<T> {
    // Try cache first
    const cached = await getCached<T>(key);
    if (cached) {
        return cached;
    }

    // Fetch fresh data
    const data = await fetcher();

    // Cache for next time
    await setCache(key, data, ttl);

    return data;
}

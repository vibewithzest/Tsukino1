// Manga API Routes - Server-side endpoints
import type { RequestHandler } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';

// GET /api/manga - Get trending manga
export const onGet: RequestHandler = async ({ json, url }) => {
    const sort = url.searchParams.get('sort') || 'trending';
    const query = url.searchParams.get('q');

    try {
        let results;

        if (query) {
            results = await aggregator.searchManga(query);
        } else if (sort === 'latest') {
            results = await aggregator.getLatest();
        } else {
            results = await aggregator.getTrending();
        }

        json(200, { success: true, data: results });
    } catch (error) {
        json(500, { success: false, error: 'Failed to fetch manga' });
    }
};

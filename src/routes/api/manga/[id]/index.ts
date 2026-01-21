// Manga Details API Route
import type { RequestHandler } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';

// GET /api/manga/[id] - Get manga details
export const onGet: RequestHandler = async ({ json, params }) => {
    try {
        const manga = await aggregator.getMangaDetails(params.id);

        if (!manga) {
            json(404, { success: false, error: 'Manga not found' });
            return;
        }

        json(200, { success: true, data: manga });
    } catch (error) {
        json(500, { success: false, error: 'Failed to fetch manga details' });
    }
};

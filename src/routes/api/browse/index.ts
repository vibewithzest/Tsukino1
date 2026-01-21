// Browse API Route - Full filter support
import type { RequestHandler } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';

// GET /api/browse - Browse with filters
export const onGet: RequestHandler = async ({ json, url }) => {
    try {
        const sort = url.searchParams.get('sort') || 'views_30d';
        const page = parseInt(url.searchParams.get('page') || '1');
        const limit = parseInt(url.searchParams.get('limit') || '24');
        const type = url.searchParams.get('type');
        const genre = url.searchParams.get('genre');
        const status = url.searchParams.get('status');

        const filters: any = { sort, page, limit };

        if (type) filters.types = [type];
        if (genre) filters.genres = [parseInt(genre)];
        if (status) filters.statuses = [status];

        const results = await aggregator.browse(filters);

        json(200, {
            success: true,
            data: results,
            filters: { sort, page, limit, type, genre, status },
        });
    } catch (error) {
        json(500, { success: false, error: 'Failed to browse manga' });
    }
};

// Filters API Route - Get available filter options
import type { RequestHandler } from '@builder.io/qwik-city';
import { SORT_OPTIONS, GENRES, TYPES, STATUSES, DEMOGRAPHICS } from '~/lib/api/comix';

// GET /api/filters - Get all filter options
export const onGet: RequestHandler = async ({ json }) => {
    json(200, {
        success: true,
        data: {
            sortOptions: Object.entries(SORT_OPTIONS).map(([key, value]) => ({
                key,
                value,
                label: key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
            })),
            genres: GENRES,
            types: TYPES.map(t => ({
                value: t,
                label: t.charAt(0).toUpperCase() + t.slice(1),
            })),
            statuses: STATUSES,
            demographics: DEMOGRAPHICS,
        },
    });
};

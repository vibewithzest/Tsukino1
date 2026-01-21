// Recommendations API - GET personalized recommendations
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id]/recommendations
export const onGet: RequestHandler = async ({ params, json }) => {
    try {
        const recommendations = await db.getRecommendations(params.id);
        json(200, recommendations);
    } catch (error) {
        console.error('Error getting recommendations:', error);
        json(500, { error: 'Failed to get recommendations' });
    }
};

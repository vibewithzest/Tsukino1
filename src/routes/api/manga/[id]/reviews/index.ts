// Reviews API - GET manga reviews / POST new review
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/manga/[id]/reviews
export const onGet: RequestHandler = async ({ params, json }) => {
    try {
        const reviews = await db.getReviews(params.id);
        const avgRating = await db.getMangaRating(params.id);
        json(200, { reviews, ...avgRating });
    } catch (error) {
        console.error('Error getting reviews:', error);
        json(500, { error: 'Failed to get reviews' });
    }
};

// POST /api/manga/[id]/reviews - Add review
export const onPost: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        if (!body.userId || !body.rating) {
            json(400, { error: 'userId and rating required' });
            return;
        }
        await db.addReview(body.userId, params.id, body.rating, body.content);
        json(200, { success: true });
    } catch (error) {
        console.error('Error adding review:', error);
        json(500, { error: 'Failed to add review' });
    }
};

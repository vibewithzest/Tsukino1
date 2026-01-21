// History API Endpoints - Reading history management
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id]/history - Get reading history
export const onGet: RequestHandler = async ({ params, json }) => {
    try {
        const history = await db.getHistory(params.id);
        json(200, history);
    } catch (error) {
        console.error('Error getting history:', error);
        json(500, { error: 'Failed to get history' });
    }
};

// POST /api/user/[id]/history - Add to history
export const onPost: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        await db.addToHistory(params.id, body);
        json(200, { success: true });
    } catch (error) {
        console.error('Error adding to history:', error);
        json(500, { error: 'Failed to add to history' });
    }
};

// DELETE /api/user/[id]/history - Clear history
export const onDelete: RequestHandler = async ({ params, json }) => {
    try {
        await db.clearHistory(params.id);
        json(200, { success: true });
    } catch (error) {
        console.error('Error clearing history:', error);
        json(500, { error: 'Failed to clear history' });
    }
};

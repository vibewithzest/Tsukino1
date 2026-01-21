// Bookmarks API Endpoints - Bookmark management
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id]/bookmarks - Get bookmarks
export const onGet: RequestHandler = async ({ params, json }) => {
    try {
        const bookmarks = await db.getBookmarks(params.id);
        json(200, bookmarks);
    } catch (error) {
        console.error('Error getting bookmarks:', error);
        json(500, { error: 'Failed to get bookmarks' });
    }
};

// POST /api/user/[id]/bookmarks - Add bookmark
export const onPost: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        await db.addBookmark(params.id, body);
        json(200, { success: true });
    } catch (error) {
        console.error('Error adding bookmark:', error);
        json(500, { error: 'Failed to add bookmark' });
    }
};

// DELETE /api/user/[id]/bookmarks/[mangaId] handled by separate file

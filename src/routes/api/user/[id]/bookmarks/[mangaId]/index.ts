// Remove Bookmark Endpoint - DELETE /api/user/[id]/bookmarks/[mangaId]
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

export const onDelete: RequestHandler = async ({ params, json }) => {
    try {
        await db.removeBookmark(params.id, params.mangaId);
        json(200, { success: true });
    } catch (error) {
        console.error('Error removing bookmark:', error);
        json(500, { error: 'Failed to remove bookmark' });
    }
};

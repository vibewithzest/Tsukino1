// Comments API for Manga/Chapter discussions
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/manga/[id]/comments?chapter=chapterId
export const onGet: RequestHandler = async ({ params, query, json }) => {
    try {
        const chapterId = query.get('chapter') || undefined;
        const limit = parseInt(query.get('limit') || '50');
        const comments = await db.getComments(params.id, chapterId, limit);
        json(200, comments);
    } catch (error) {
        console.error('Error getting comments:', error);
        json(500, { error: 'Failed to get comments' });
    }
};

// POST /api/manga/[id]/comments
export const onPost: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        if (!body.userId || !body.content) {
            json(400, { error: 'userId and content required' });
            return;
        }

        await db.addComment({
            userId: body.userId,
            username: body.username || 'Anonymous',
            mangaId: params.id,
            chapterId: body.chapterId,
            content: body.content,
            parentId: body.parentId,
        });

        json(200, { success: true });
    } catch (error) {
        console.error('Error adding comment:', error);
        json(500, { error: 'Failed to add comment' });
    }
};

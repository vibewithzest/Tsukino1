// Reading List API - GET (list) / POST (add) / PUT (update) / DELETE (remove)
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id]/list?type=plan|reading|completed|dropped
export const onGet: RequestHandler = async ({ params, query, json }) => {
    try {
        const listType = query.get('type') as db.ListType | undefined;
        const list = await db.getReadingList(params.id, listType);
        json(200, list);
    } catch (error) {
        console.error('Error getting reading list:', error);
        json(500, { error: 'Failed to get reading list' });
    }
};

// POST /api/user/[id]/list - Add manga to list
export const onPost: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        await db.addToList(params.id, {
            mangaId: body.mangaId,
            mangaTitle: body.mangaTitle,
            mangaCover: body.mangaCover,
            listType: body.listType || 'plan',
        });
        json(200, { success: true });
    } catch (error) {
        console.error('Error adding to list:', error);
        json(500, { error: 'Failed to add to list' });
    }
};

// PUT /api/user/[id]/list - Update list status
export const onPut: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        await db.updateListStatus(params.id, body.mangaId, body.listType);
        json(200, { success: true });
    } catch (error) {
        console.error('Error updating list:', error);
        json(500, { error: 'Failed to update list' });
    }
};

// DELETE /api/user/[id]/list - Remove from list
export const onDelete: RequestHandler = async ({ params, query, json }) => {
    try {
        const mangaId = query.get('mangaId');
        if (!mangaId) {
            json(400, { error: 'Missing mangaId' });
            return;
        }
        await db.removeFromList(params.id, mangaId);
        json(200, { success: true });
    } catch (error) {
        console.error('Error removing from list:', error);
        json(500, { error: 'Failed to remove from list' });
    }
};

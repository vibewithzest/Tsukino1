// User API Endpoints - Profile, history, bookmarks
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id] - Get user profile
export const onGet: RequestHandler = async ({ params, json }) => {
    try {
        const user = await db.getUser(params.id);
        if (!user) {
            // Create new user if doesn't exist
            const newUser = await db.createUser(params.id);
            json(200, newUser);
            return;
        }
        json(200, user);
    } catch (error) {
        console.error('Error getting user:', error);
        json(500, { error: 'Failed to get user' });
    }
};

// PUT /api/user/[id] - Update user
export const onPut: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        if (body.username) {
            await db.updateUsername(params.id, body.username);
        }
        const user = await db.getUser(params.id);
        json(200, user);
    } catch (error) {
        console.error('Error updating user:', error);
        json(500, { error: 'Failed to update user' });
    }
};

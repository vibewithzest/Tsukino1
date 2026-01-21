// User Follow API - GET followers/following / POST follow / DELETE unfollow
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id]/follows?type=followers|following
export const onGet: RequestHandler = async ({ params, query, json }) => {
    try {
        const type = query.get('type') || 'following';
        const users = type === 'followers'
            ? await db.getFollowers(params.id)
            : await db.getFollowing(params.id);
        json(200, users);
    } catch (error) {
        console.error('Error getting follows:', error);
        json(500, { error: 'Failed to get follows' });
    }
};

// POST /api/user/[id]/follows - Follow user
export const onPost: RequestHandler = async ({ params, request, json }) => {
    try {
        const body = await request.json();
        if (!body.followerId) {
            json(400, { error: 'followerId required' });
            return;
        }
        await db.followUser(body.followerId, params.id);
        json(200, { success: true });
    } catch (error) {
        console.error('Error following user:', error);
        json(500, { error: 'Failed to follow user' });
    }
};

// DELETE /api/user/[id]/follows - Unfollow user
export const onDelete: RequestHandler = async ({ params, query, json }) => {
    try {
        const followerId = query.get('followerId');
        if (!followerId) {
            json(400, { error: 'followerId required' });
            return;
        }
        await db.unfollowUser(followerId, params.id);
        json(200, { success: true });
    } catch (error) {
        console.error('Error unfollowing user:', error);
        json(500, { error: 'Failed to unfollow user' });
    }
};

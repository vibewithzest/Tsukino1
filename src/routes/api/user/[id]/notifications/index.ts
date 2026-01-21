// Notifications API - GET / PUT (mark read)
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id]/notifications
export const onGet: RequestHandler = async ({ params, json }) => {
    try {
        const notifications = await db.getNotifications(params.id);
        json(200, notifications);
    } catch (error) {
        console.error('Error getting notifications:', error);
        json(500, { error: 'Failed to get notifications' });
    }
};

// PUT /api/user/[id]/notifications - Mark all as read
export const onPut: RequestHandler = async ({ params, json }) => {
    try {
        await db.markAllNotificationsRead(params.id);
        json(200, { success: true });
    } catch (error) {
        console.error('Error marking notifications read:', error);
        json(500, { error: 'Failed to mark notifications read' });
    }
};

// Continue Reading API - GET recently read manga
import type { RequestHandler } from '@builder.io/qwik-city';
import * as db from '~/lib/db';

// GET /api/user/[id]/continue
export const onGet: RequestHandler = async ({ params, json }) => {
    try {
        const continueReading = await db.getContinueReading(params.id);
        json(200, continueReading);
    } catch (error) {
        console.error('Error getting continue reading:', error);
        json(500, { error: 'Failed to get continue reading' });
    }
};

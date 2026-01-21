import type { RequestHandler } from '@builder.io/qwik-city';
import { initializeDatabase } from '~/lib/db';

export const onGet: RequestHandler = async ({ json }) => {
    try {
        await initializeDatabase();
        json(200, {
            success: true,
            message: 'Database initialized/updated successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Database initialization failed:', error);
        json(500, {
            success: false,
            error: 'Failed to initialize database',
            details: error instanceof Error ? error.message : String(error)
        });
    }
};

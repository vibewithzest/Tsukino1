// Image Proxy API Route for Tsukino
// Handles CORS for manga images from external sources

import type { RequestHandler } from '@builder.io/qwik-city';

export const onGet: RequestHandler = async ({ query, send }) => {
    const url = query.get('url');

    if (!url) {
        send(400, 'Missing URL parameter');
        return;
    }

    let parsedUrl: URL;
    try {
        parsedUrl = new URL(url);
    } catch {
        send(400, 'Invalid URL');
        return;
    }

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': parsedUrl.origin + '/',
                'Origin': parsedUrl.origin,
                'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
            },
        });

        if (!response.ok) {
            // Return transparent 1x1 PNG fallback
            const fallback = Buffer.from(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
                'base64'
            );
            send(new Response(fallback, {
                headers: {
                    'Content-Type': 'image/png',
                    'Cache-Control': 'public, max-age=60',
                },
            }));
            return;
        }

        const buffer = await response.arrayBuffer();
        send(new Response(buffer, {
            headers: {
                'Content-Type': response.headers.get('Content-Type') || 'image/jpeg',
                'Cache-Control': 'public, max-age=31536000, immutable',
                'Access-Control-Allow-Origin': '*',
            },
        }));
    } catch {
        // Error fallback
        const fallback = Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
            'base64'
        );
        send(new Response(fallback, {
            headers: {
                'Content-Type': 'image/png',
                'Cache-Control': 'public, max-age=60',
            },
        }));
    }
};

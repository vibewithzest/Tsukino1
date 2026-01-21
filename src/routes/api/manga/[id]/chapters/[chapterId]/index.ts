// Chapter Images API Route
import type { RequestHandler } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';

// GET /api/manga/[id]/chapters/[chapterId] - Get chapter images
export const onGet: RequestHandler = async ({ json, params }) => {
    try {
        const images = await aggregator.getChapterImages(params.id, params.chapterId);

        if (!images.length) {
            json(404, { success: false, error: 'Chapter not found or no images' });
            return;
        }

        json(200, {
            success: true,
            data: {
                mangaId: params.id,
                chapterId: params.chapterId,
                images
            }
        });
    } catch (error) {
        json(500, { success: false, error: 'Failed to fetch chapter images' });
    }
};

// Tool: list_images
// List generated images with pagination and search
import { listImages as apiListImages } from '../api/client.js';
import { config } from '../config.js';
export const listImagesTool = {
    name: 'list_images',
    description: 'List generated images with pagination. Can search by prompt text.',
    inputSchema: {
        type: 'object',
        properties: {
            page: {
                type: 'number',
                description: 'Page number (default: 1)'
            },
            per_page: {
                type: 'number',
                description: 'Items per page, max 50 (default: 12)'
            },
            search: {
                type: 'string',
                description: 'Search filter for prompt text'
            }
        },
        required: []
    },
    handler: async (args) => {
        const result = await apiListImages(args.page || 1, Math.min(args.per_page || 12, 50), args.search);
        const images = result.items.map(img => ({
            id: img.id,
            prompt: img.prompt,
            url: `${config.apiUrl}${img.url}`
        }));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        images,
                        pagination: {
                            page: result.page,
                            per_page: result.perPage,
                            total: result.total,
                            total_pages: result.totalPages,
                            has_next: result.hasNext,
                            has_prev: result.hasPrev
                        }
                    }, null, 2)
                }
            ]
        };
    }
};

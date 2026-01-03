// Tool: get_image
// Get details of a specific image
import { getImage as apiGetImage } from '../api/client.js';
import { config } from '../config.js';
export const getImageTool = {
    name: 'get_image',
    description: 'Get details of a specific image by its ID.',
    inputSchema: {
        type: 'object',
        properties: {
            image_id: {
                type: 'string',
                description: 'The image ID (timestamp format, e.g., 20251208063218)'
            }
        },
        required: ['image_id']
    },
    handler: async (args) => {
        const image = await apiGetImage(args.image_id);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        id: image.id,
                        filename: image.filename,
                        prompt: image.prompt,
                        url: `${config.apiUrl}${image.url}`,
                        thumbnail_url: image.thumbnailUrl ? `${config.apiUrl}${image.thumbnailUrl}` : null,
                        created_at: image.createdAt
                    }, null, 2)
                }
            ]
        };
    }
};

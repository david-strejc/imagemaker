// Tool: delete_image
// Delete an image from the server
import { deleteImage as apiDeleteImage, getImage } from '../api/client.js';
export const deleteImageTool = {
    name: 'delete_image',
    description: 'Delete an image from the server. This action cannot be undone.',
    inputSchema: {
        type: 'object',
        properties: {
            image_id: {
                type: 'string',
                description: 'The image ID to delete'
            }
        },
        required: ['image_id']
    },
    handler: async (args) => {
        // First get the image to find filename
        const image = await getImage(args.image_id);
        await apiDeleteImage(image.filename);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        success: true,
                        message: `Image ${args.image_id} deleted successfully`
                    }, null, 2)
                }
            ]
        };
    }
};

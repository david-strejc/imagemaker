// Tool: upload_image
// Upload a local image to the server
import { uploadImage as apiUploadImage } from '../api/client.js';
import { config } from '../config.js';
import * as fs from 'fs/promises';
import * as path from 'path';
export const uploadImageTool = {
    name: 'upload_image',
    description: 'Upload a local image to the server for use as a reference in image generation.',
    inputSchema: {
        type: 'object',
        properties: {
            file_path: {
                type: 'string',
                description: 'Absolute path to the local image file'
            }
        },
        required: ['file_path']
    },
    handler: async (args) => {
        // Read local file
        const imageData = await fs.readFile(args.file_path);
        const filename = path.basename(args.file_path);
        // Upload to server
        const result = await apiUploadImage(imageData, filename);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        success: true,
                        image_id: result.id,
                        filename: result.filename,
                        url: `${config.apiUrl}${result.url}`,
                        message: 'Image uploaded. Use this image_id as reference_image_id in generate_image.'
                    }, null, 2)
                }
            ]
        };
    }
};

// Tool: generate_image
// Generate a new image using AI
import { generateImage as apiGenerateImage, getImage, downloadImage } from '../api/client.js';
import { config } from '../config.js';
export const generateImageTool = {
    name: 'generate_image',
    description: 'Generate a new AI image. Use Gemini for 4K high-resolution images, or Replicate (Flux) for fast generation. Can use a reference image for style transfer with Gemini.',
    inputSchema: {
        type: 'object',
        properties: {
            prompt: {
                type: 'string',
                description: 'The image generation prompt (be detailed for best results)'
            },
            model: {
                type: 'string',
                enum: ['gemini', 'replicate'],
                description: 'gemini = 4K resolution (default), replicate = Flux model'
            },
            aspect_ratio: {
                type: 'string',
                enum: ['1:1', '4:3', '3:2', '16:9', '9:16', '2:3', '3:4', '4:5', '5:4', '21:9'],
                description: 'Image aspect ratio (default: 16:9)'
            },
            reference_image_id: {
                type: 'string',
                description: 'ID of existing image to use as style reference (Gemini only)'
            }
        },
        required: ['prompt']
    },
    handler: async (args) => {
        let referenceImage;
        // If reference image provided, fetch thumbnail and convert to base64
        if (args.reference_image_id && (!args.model || args.model === 'gemini')) {
            const refImage = await getImage(args.reference_image_id);
            // Use thumbnail for reference (smaller, faster) - fall back to full if no thumbnail
            const refUrl = refImage.thumbnailUrl || refImage.url;
            const imageBuffer = await downloadImage(refUrl, false);
            referenceImage = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
        }
        const result = await apiGenerateImage(args.prompt, args.model || 'gemini', args.aspect_ratio || '16:9', referenceImage);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        success: true,
                        image_id: result.id,
                        filename: result.filename,
                        url: `${config.apiUrl}${result.url}`,
                        thumbnail_url: `${config.apiUrl}${result.thumbnailUrl}`,
                        model: result.model,
                        prompt: result.prompt,
                        aspect_ratio: result.aspectRatio
                    }, null, 2)
                }
            ]
        };
    }
};

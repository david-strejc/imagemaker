// Tool: enhance_prompt
// Enhances a basic prompt into a detailed image generation prompt
import { enhancePrompt as apiEnhancePrompt } from '../api/client.js';
export const enhancePromptTool = {
    name: 'enhance_prompt',
    description: 'Enhance a basic prompt into a detailed, optimized prompt for AI image generation. Use style presets for specific types of images.',
    inputSchema: {
        type: 'object',
        properties: {
            prompt: {
                type: 'string',
                description: 'The basic prompt to enhance (e.g., "cat playing")'
            },
            style: {
                type: 'string',
                enum: [
                    'none', 'photorealistic', 'infographic', 'webdesign', 'logo',
                    'product', 'portrait', 'landscape', 'illustration', 'digital_art',
                    'anime', 'oil_painting', 'watercolor', 'sketch', '3d_render',
                    'cinematic', 'architecture', 'fashion', 'food', 'abstract'
                ],
                description: 'Style preset (default: none)'
            }
        },
        required: ['prompt']
    },
    handler: async (args) => {
        const enhanced = await apiEnhancePrompt(args.prompt, args.style || 'none');
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        original: args.prompt,
                        style: args.style || 'none',
                        enhanced
                    }, null, 2)
                }
            ]
        };
    }
};

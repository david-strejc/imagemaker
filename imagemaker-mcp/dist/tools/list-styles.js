// Tool: list_styles
// List available prompt enhancement styles
import { listStyles as apiListStyles } from '../api/client.js';
export const listStylesTool = {
    name: 'list_styles',
    description: 'List available prompt enhancement styles for use with enhance_prompt.',
    inputSchema: {
        type: 'object',
        properties: {},
        required: []
    },
    handler: async () => {
        const result = await apiListStyles();
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        styles: result.styles
                    }, null, 2)
                }
            ]
        };
    }
};

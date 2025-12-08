// Tool: list_models
// List available image generation models
import { listModels as apiListModels } from '../api/client.js';
export const listModelsTool = {
    name: 'list_models',
    description: 'List available image generation models and their capabilities.',
    inputSchema: {
        type: 'object',
        properties: {},
        required: []
    },
    handler: async () => {
        const result = await apiListModels();
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        models: result.models.map(m => ({
                            id: m.id,
                            name: m.name,
                            provider: m.provider,
                            description: m.description
                        }))
                    }, null, 2)
                }
            ]
        };
    }
};

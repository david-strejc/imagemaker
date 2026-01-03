export declare const generateImageTool: {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            prompt: {
                type: string;
                description: string;
            };
            model: {
                type: string;
                enum: string[];
                description: string;
            };
            aspect_ratio: {
                type: string;
                enum: string[];
                description: string;
            };
            reference_image_id: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
    handler: (args: {
        prompt: string;
        model?: "gemini" | "replicate";
        aspect_ratio?: string;
        reference_image_id?: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};

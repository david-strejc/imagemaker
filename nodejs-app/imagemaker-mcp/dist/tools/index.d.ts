export { enhancePromptTool } from './enhance-prompt.js';
export { generateImageTool } from './generate-image.js';
export { listImagesTool } from './list-images.js';
export { getImageTool } from './get-image.js';
export { downloadImageTool } from './download-image.js';
export { uploadImageTool } from './upload-image.js';
export { deleteImageTool } from './delete-image.js';
export { listModelsTool } from './list-models.js';
export { listStylesTool } from './list-styles.js';
export declare const allTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            prompt: {
                type: string;
                description: string;
            };
            style: {
                type: string;
                enum: string[];
                description: string;
            };
        };
        required: string[];
    };
    handler: (args: {
        prompt: string;
        style?: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
} | {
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
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            page: {
                type: string;
                description: string;
            };
            per_page: {
                type: string;
                description: string;
            };
            search: {
                type: string;
                description: string;
            };
        };
        required: never[];
    };
    handler: (args: {
        page?: number;
        per_page?: number;
        search?: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            image_id: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
    handler: (args: {
        image_id: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            image_id: {
                type: string;
                description: string;
            };
            output_path: {
                type: string;
                description: string;
            };
            compressed: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
    handler: (args: {
        image_id: string;
        output_path?: string;
        compressed?: boolean;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            file_path: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
    handler: (args: {
        file_path: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {};
        required: never[];
    };
    handler: () => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
})[];

export declare const downloadImageTool: {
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
};

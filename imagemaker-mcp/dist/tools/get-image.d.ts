export declare const getImageTool: {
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
};

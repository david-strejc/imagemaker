export declare const uploadImageTool: {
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
};

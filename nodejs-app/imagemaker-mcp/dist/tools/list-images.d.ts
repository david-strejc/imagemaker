export declare const listImagesTool: {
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
};

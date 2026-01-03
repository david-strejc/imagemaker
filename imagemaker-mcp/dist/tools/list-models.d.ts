export declare const listModelsTool: {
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
};

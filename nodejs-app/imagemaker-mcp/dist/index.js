#!/usr/bin/env node
// MCP Server for Image Generator API
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { validateConfig } from './config.js';
import { allTools } from './tools/index.js';
// Validate configuration
validateConfig();
// Create MCP server
const server = new Server({
    name: 'imagemaker-mcp',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
// Handle list_tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: allTools.map(tool => ({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema
        }))
    };
});
// Handle call_tool request
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = allTools.find(t => t.name === name);
    if (!tool) {
        throw new Error(`Unknown tool: ${name}`);
    }
    try {
        return await tool.handler(args);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({ error: message }, null, 2)
                }
            ],
            isError: true
        };
    }
});
// Start server
const transport = new StdioServerTransport();
server.connect(transport).catch(console.error);
console.error('ImageMaker MCP Server started');

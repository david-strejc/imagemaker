// Tool: download_image
// Download an image to local filesystem
import { getImage, downloadImage as apiDownloadImage } from '../api/client.js';
import { config } from '../config.js';
import * as fs from 'fs/promises';
import * as path from 'path';
export const downloadImageTool = {
    name: 'download_image',
    description: 'Download an image to local filesystem. Returns the local file path.',
    inputSchema: {
        type: 'object',
        properties: {
            image_id: {
                type: 'string',
                description: 'The image ID to download'
            },
            output_path: {
                type: 'string',
                description: 'Custom output directory (default: IMAGEMAKER_DOWNLOAD_DIR)'
            },
            compressed: {
                type: 'boolean',
                description: 'Download compressed version (default: false)'
            }
        },
        required: ['image_id']
    },
    handler: async (args) => {
        // Get image details
        const image = await getImage(args.image_id);
        // Determine output directory
        const outputDir = args.output_path || config.downloadDir;
        await fs.mkdir(outputDir, { recursive: true });
        // Download image - use thumbnail URL if compressed requested, otherwise full URL
        const downloadUrl = args.compressed && image.thumbnailUrl ? image.thumbnailUrl : image.url;
        const imageData = await apiDownloadImage(downloadUrl);
        // Determine filename based on what we downloaded
        const filename = args.compressed && image.thumbnailUrl
            ? image.filename.replace(/(\.\w+)$/, '_thumb.jpg')
            : image.filename;
        const localPath = path.join(outputDir, filename);
        // Save to disk
        await fs.writeFile(localPath, imageData);
        const stats = await fs.stat(localPath);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        success: true,
                        local_path: localPath,
                        size_bytes: stats.size,
                        size_human: `${(stats.size / 1024 / 1024).toFixed(2)} MB`
                    }, null, 2)
                }
            ]
        };
    }
};

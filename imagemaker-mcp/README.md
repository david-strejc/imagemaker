# ImageMaker MCP Server

An MCP (Model Context Protocol) server that enables Claude and other AI assistants to generate, manage, and download AI-generated images through a backend API.

## What This Does

This MCP server connects Claude Code to an ImageMaker backend API, giving you these capabilities:

- **Generate 4K images** using Google Gemini or Replicate Flux models
- **Enhance prompts** with AI-powered optimization and 20 style presets
- **Use reference images** for style transfer (Gemini only)
- **Browse and search** the image gallery
- **Download images** to your local filesystem
- **Upload images** to use as references

## Prerequisites

Before installing, you need:

1. **Node.js 20+** installed
2. **An ImageMaker backend API** running (see [main README](../README.md) for backend setup)
3. **API credentials** (username/password for Basic Auth to the backend)

## Installation

### Step 1: Build

```bash
# From the imagemaker repo root
cd imagemaker-mcp
npm install
npm run build
```

Or standalone:

```bash
git clone https://github.com/david-strejc/imagemaker.git
cd imagemaker/imagemaker-mcp
npm install
npm run build
```

### Step 2: Configure Claude Code

Add the MCP server to your Claude Code configuration.

**Option A: Global configuration** (available in all projects)

Edit `~/.claude/mcp_servers.json`:

```json
{
  "mcpServers": {
    "imagemaker": {
      "command": "node",
      "args": ["/absolute/path/to/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "https://your-imagemaker-api.example.com",
        "IMAGEMAKER_AUTH_USER": "your_username",
        "IMAGEMAKER_AUTH_PASS": "your_password",
        "IMAGEMAKER_DOWNLOAD_DIR": "/tmp/imagemaker-downloads"
      }
    }
  }
}
```

**Option B: Project-specific configuration**

Create `.mcp.json` in your project root:

```json
{
  "mcpServers": {
    "imagemaker": {
      "command": "node",
      "args": ["/absolute/path/to/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "https://your-imagemaker-api.example.com",
        "IMAGEMAKER_AUTH_USER": "your_username",
        "IMAGEMAKER_AUTH_PASS": "your_password",
        "IMAGEMAKER_DOWNLOAD_DIR": "/tmp/imagemaker-downloads"
      }
    }
  }
}
```

### Step 3: Restart Claude Code

After configuration, restart Claude Code. Verify the MCP server is loaded by running `/mcp` command.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `IMAGEMAKER_API_URL` | Yes | Base URL of the ImageMaker backend API |
| `IMAGEMAKER_AUTH_USER` | Yes | Username for HTTP Basic Authentication |
| `IMAGEMAKER_AUTH_PASS` | Yes | Password for HTTP Basic Authentication |
| `IMAGEMAKER_DOWNLOAD_DIR` | No | Directory for downloaded images (default: `/tmp/imagemaker-downloads`) |
| `IMAGEMAKER_TIMEOUT` | No | Request timeout in ms (default: `120000` = 2 minutes) |

## Available Tools

Once installed, Claude will have access to these tools:

### `generate_image`
Generate a new AI image.

**Parameters:**
- `prompt` (required): The image generation prompt
- `model`: `"gemini"` (4K, default) or `"replicate"` (Flux, faster)
- `aspect_ratio`: `"1:1"`, `"4:3"`, `"3:2"`, `"16:9"` (default), `"9:16"`, `"2:3"`, `"3:4"`, `"4:5"`, `"5:4"`, `"21:9"`
- `reference_image_id`: ID of existing image to use as style reference (Gemini only)

**Returns:** Image ID, URLs (full + thumbnail), model used, prompt, aspect ratio

### `enhance_prompt`
Enhance a basic prompt into a detailed, optimized prompt for better image generation.

**Parameters:**
- `prompt` (required): Basic prompt to enhance (e.g., "a cat")
- `style`: Style preset - `"none"`, `"photorealistic"`, `"cinematic"`, `"anime"`, `"oil_painting"`, `"watercolor"`, `"sketch"`, `"3d_render"`, `"product"`, `"portrait"`, `"landscape"`, `"illustration"`, `"digital_art"`, `"infographic"`, `"webdesign"`, `"logo"`, `"architecture"`, `"fashion"`, `"food"`, `"abstract"`

**Returns:** Original prompt, style used, enhanced prompt

### `list_images`
List images in the gallery with pagination and search.

**Parameters:**
- `page`: Page number (default: 1)
- `per_page`: Items per page, max 50 (default: 12)
- `search`: Filter by prompt text

**Returns:** Array of images with IDs and prompts, pagination info

### `get_image`
Get details of a specific image.

**Parameters:**
- `image_id` (required): The image ID (14-digit timestamp, e.g., `"20251208063218"`)

**Returns:** Full image details including URLs, prompt, creation date

### `download_image`
Download an image to local filesystem.

**Parameters:**
- `image_id` (required): The image ID to download
- `output_path`: Custom output directory (default: `IMAGEMAKER_DOWNLOAD_DIR`)
- `compressed`: Download thumbnail instead of full 4K image (default: false)

**Returns:** Local file path, file size

### `upload_image`
Upload a local image to use as reference for generation.

**Parameters:**
- `file_path` (required): Absolute path to local image file

**Returns:** Uploaded image ID (use as `reference_image_id` in `generate_image`)

### `delete_image`
Delete an image from the server.

**Parameters:**
- `image_id` (required): The image ID to delete

**Returns:** Success confirmation

### `list_models`
List available image generation models.

**Returns:** Array of models with IDs, names, providers, descriptions

### `list_styles`
List available prompt enhancement styles.

**Returns:** Array of styles with IDs and descriptions

## Usage Examples

### Basic image generation
```
User: Generate an image of a sunset over mountains

Claude: I'll generate that image for you.
[Uses generate_image with prompt="A sunset over mountains"]

Result: Generated image ID 20251208123456
URL: https://api.example.com/images/20251208123456_a_sunset_over_mountains.jpg
```

### Enhanced prompt with style
```
User: Create a professional product photo of headphones

Claude: I'll enhance the prompt first for better results.
[Uses enhance_prompt with prompt="headphones", style="product"]
-> Enhanced: "Professional studio photograph of premium over-ear headphones on white seamless background, soft box lighting from above, subtle reflection on surface..."

[Uses generate_image with the enhanced prompt, aspect_ratio="1:1"]
Result: 4K product image generated
```

### Style transfer with reference image
```
User: Make a new image based on image 20251208063032 but add northern lights

Claude: I'll use that image as a style reference.
[Uses get_image to fetch details of 20251208063032]
[Uses generate_image with reference_image_id="20251208063032", prompt="Add vibrant aurora borealis dancing in the night sky"]

Result: New image generated with the style of the reference
```

### Search and download
```
User: Find cat images and download the first one to my desktop

Claude: I'll search for cat images and download one.
[Uses list_images with search="cat"]
Found 5 images. First one is ID 20251208063218.

[Uses download_image with image_id="20251208063218", output_path="/home/user/Desktop"]
Result: Downloaded to /home/user/Desktop/20251208063218_a_cute_cat.jpg (10.5 MB)
```

## Image Specifications

### Gemini Model (Default)
- **Resolution:** 4K (up to 5504x3072 for 16:9)
- **Format:** JPEG
- **Best for:** High-quality images, style transfer with references

### Replicate Flux Model
- **Resolution:** Variable (typically 1024x1024 base)
- **Format:** JPEG
- **Best for:** Faster generation, when 4K isn't needed

### Thumbnails
- **Resolution:** Max 1920px on longest side (FullHD equivalent)
- **Purpose:** Gallery browsing, reference images (faster transfer)

## Troubleshooting

### MCP server not showing in `/mcp`
1. Check the path in your config is absolute and correct
2. Ensure `npm run build` completed successfully
3. Restart Claude Code completely

### Authentication errors
1. Verify `IMAGEMAKER_AUTH_USER` and `IMAGEMAKER_AUTH_PASS` are correct
2. Check `IMAGEMAKER_API_URL` is accessible

### Timeout errors
1. Image generation can take 30-60 seconds for 4K
2. Increase `IMAGEMAKER_TIMEOUT` if needed (default: 120000ms)

### "No image generated" error
1. The prompt may have triggered safety filters
2. Try rephrasing the prompt

## Backend API Requirements

This MCP server expects a backend API with these endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/models` | List models |
| GET | `/api/styles` | List prompt styles |
| GET | `/api/images` | List images (supports `page`, `perPage`, `search` params) |
| GET | `/api/images/:id` | Get image by ID |
| POST | `/api/generate/gemini` | Generate with Gemini |
| POST | `/api/generate/replicate` | Generate with Replicate |
| POST | `/api/enhance-prompt` | Enhance prompt |
| POST | `/api/upload` | Upload image |
| DELETE | `/api/images/:filename` | Delete image |
| GET | `/images/:filename` | Serve image files |

## Deployment

### Quick Deploy Config

For a production ImageMaker backend at `https://images.example.com`:

**~/.claude/mcp_servers.json:**
```json
{
  "mcpServers": {
    "imagemaker": {
      "command": "node",
      "args": ["/opt/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "https://images.example.com",
        "IMAGEMAKER_AUTH_USER": "api_user",
        "IMAGEMAKER_AUTH_PASS": "secure_password",
        "IMAGEMAKER_DOWNLOAD_DIR": "~/Downloads/imagemaker"
      }
    }
  }
}
```

### Deploy to Server

If you want the MCP server available system-wide:

```bash
# Clone to /opt
sudo git clone https://github.com/david-strejc/imagemaker.git /opt/imagemaker
cd /opt/imagemaker/imagemaker-mcp
sudo npm install
sudo npm run build

# Set permissions
sudo chown -R $USER:$USER /opt/imagemaker/imagemaker-mcp
```

### Multiple Environments

You can configure multiple ImageMaker backends:

```json
{
  "mcpServers": {
    "imagemaker-prod": {
      "command": "node",
      "args": ["/opt/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "https://images.example.com",
        "IMAGEMAKER_AUTH_USER": "prod_user",
        "IMAGEMAKER_AUTH_PASS": "prod_pass"
      }
    },
    "imagemaker-dev": {
      "command": "node",
      "args": ["/opt/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "http://localhost:35353",
        "IMAGEMAKER_AUTH_USER": "dev_user",
        "IMAGEMAKER_AUTH_PASS": "dev_pass"
      }
    }
  }
}
```

## Security Notes

- **Never commit credentials** - Use environment variables in MCP config
- **Use HTTPS** - Always use HTTPS for production API URLs
- **Rotate passwords** - Change Basic Auth credentials regularly
- **Limit access** - Use firewall rules to restrict API access

## License

MIT

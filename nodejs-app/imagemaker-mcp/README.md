# ImageMaker MCP Server

MCP (Model Context Protocol) server for the Image Generator API. Allows Claude to generate, manage, and download AI-generated images.

## Tools Available

| Tool | Description |
|------|-------------|
| `enhance_prompt` | Enhance a basic prompt into a detailed, optimized prompt for AI image generation |
| `generate_image` | Generate a new AI image using Gemini (4K) or Replicate (Flux) |
| `list_images` | List generated images with pagination and search |
| `get_image` | Get details of a specific image by ID |
| `download_image` | Download an image to local filesystem |
| `upload_image` | Upload a local image for use as reference |
| `delete_image` | Delete an image from the server |
| `list_models` | List available image generation models |
| `list_styles` | List available prompt enhancement styles |

## Installation

```bash
cd imagemaker-mcp
npm install
npm run build
```

## Configuration

Create a `.env` file or set environment variables:

```bash
# Required
IMAGEMAKER_API_URL=https://images.apertia.ai
IMAGEMAKER_AUTH_USER=apertia
IMAGEMAKER_AUTH_PASS=your_password

# Optional
IMAGEMAKER_DOWNLOAD_DIR=/tmp/imagemaker-downloads
IMAGEMAKER_TIMEOUT=120000
```

## Claude Code Integration

Add to your project's `.mcp.json`:

```json
{
  "mcpServers": {
    "imagemaker": {
      "command": "node",
      "args": ["/path/to/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "https://images.apertia.ai",
        "IMAGEMAKER_AUTH_USER": "apertia",
        "IMAGEMAKER_AUTH_PASS": "your_password",
        "IMAGEMAKER_DOWNLOAD_DIR": "/tmp/imagemaker-downloads"
      }
    }
  }
}
```

## Usage Examples

### Generate a simple image
```
User: Generate an image of a sunset over mountains

Claude uses: generate_image(prompt="A sunset over mountains", aspect_ratio="16:9")
Result: Image generated with ID 20251208123456
```

### Generate with enhanced prompt
```
User: Create a professional product photo of headphones

Claude uses:
1. enhance_prompt(prompt="headphones", style="product")
   -> "Professional studio photograph of premium over-ear headphones..."
2. generate_image(prompt=enhanced, aspect_ratio="1:1", model="gemini")
Result: 4K product image generated
```

### Use reference image
```
User: Add northern lights to image 20251208063032

Claude uses:
1. get_image(image_id="20251208063032")
2. generate_image(
     prompt="Add vibrant green and purple northern lights dancing in the sky",
     reference_image_id="20251208063032",
     model="gemini"
   )
Result: New image with northern lights
```

### Search and download
```
User: Find all cat images and download the first one

Claude uses:
1. list_images(search="cat")
2. download_image(image_id="20251208063218", output_path="/home/user/cats/")
Result: Downloaded to /home/user/cats/20251208063218_a_cute_cat.jpg
```

## Models

- **Gemini** (`gemini`): Google's Gemini 3 Pro Image Preview - generates 4K resolution images
- **Replicate** (`replicate`): Flux 1.1 Pro Ultra by Black Forest Labs - fast generation

## Styles

Available styles for prompt enhancement:
- `none` - Default detailed prompt
- `photorealistic` - Camera, lighting, composition
- `infographic` - Data visualization, clean layout
- `webdesign` - UI elements, modern interface
- `logo` - Minimalist, scalable design
- `product` - Commercial photography
- `portrait` - Subject, expression, lighting
- `landscape` - Time, weather, atmosphere
- `illustration` - Artistic style, line work
- `digital_art` - Art movement, color theory
- `anime` - Character design, cel-shading
- `oil_painting` - Brushstroke, classical style
- `watercolor` - Wet techniques, soft edges
- `sketch` - Pencil/ink, hatching
- `3d_render` - Materials, lighting setup
- `cinematic` - Film style, dramatic
- `architecture` - Building style, perspective
- `fashion` - Garment, editorial style
- `food` - Plating, appetizing lighting
- `abstract` - Color, shapes, emotion

## Aspect Ratios

Supported aspect ratios:
- `1:1` - Square
- `4:3` - Standard
- `3:2` - Classic photo
- `16:9` - Widescreen (default)
- `9:16` - Portrait/mobile
- `2:3` - Portrait
- `3:4` - Portrait standard
- `4:5` - Instagram portrait
- `5:4` - Large format
- `21:9` - Ultrawide/cinematic

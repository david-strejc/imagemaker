# ImageMaker

AI-powered image generation studio with 4K output. Generate stunning images using Google Gemini and Replicate Flux models through a modern React interface.

![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![React](https://img.shields.io/badge/React-19-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Features

- **4K Image Generation** - Create high-resolution images up to 5504x3072
- **Dual AI Models** - Google Gemini (4K default) and Replicate Flux 1.1 Pro Ultra
- **Smart Prompt Enhancement** - Claude-powered prompt optimization with 20 style presets
- **Reference Image Support** - Style transfer using existing images (Gemini only)
- **Responsive Gallery** - Mobile-first design with hamburger navigation
- **MCP Server** - Claude Code integration for AI-assisted image workflows
- **Auto Thumbnails** - FullHD thumbnails for fast gallery browsing

## Quick Start

### Prerequisites

- Node.js 20+
- API keys for: Google AI (Gemini), Replicate, Anthropic (Claude)

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/imagemaker.git
cd imagemaker/nodejs-app

# Install dependencies
npm install
cd client && npm install && npm run build && cd ..

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Start server
npm start
```

Server runs at `http://localhost:35353`

### Environment Variables

Create `.env` in `nodejs-app/`:

```bash
# Required
GEMINI_API_KEY=your_google_ai_key
REPLICATE_API_TOKEN=your_replicate_token
ANTHROPIC_API_KEY=your_anthropic_key

# Optional
PORT=35353
NODE_ENV=production
```

## Architecture

```
imagemaker/
├── nodejs-app/              # Backend + Frontend
│   ├── src/
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Image generation logic
│   │   ├── lib/             # AI client wrappers
│   │   └── utils/           # Helpers
│   ├── client/              # React frontend
│   │   └── src/
│   │       └── components/  # UI components
│   └── public/
│       └── images/          # Generated images
├── imagemaker-mcp/          # MCP server for Claude Code
│   ├── src/                 # TypeScript source
│   └── dist/                # Built JS
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/images` | List images (paginated) |
| `GET` | `/api/images/:id` | Get image details |
| `POST` | `/api/generate/gemini` | Generate with Gemini (4K) |
| `POST` | `/api/generate/replicate` | Generate with Flux |
| `POST` | `/api/enhance-prompt` | Enhance prompt with Claude |
| `POST` | `/api/upload` | Upload reference image |
| `DELETE` | `/api/images/:filename` | Delete image |

### Generate Image

```bash
curl -X POST http://localhost:35353/api/generate/gemini \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A sunset over mountains", "aspectRatio": "16:9"}'
```

### Enhance Prompt

```bash
curl -X POST http://localhost:35353/api/enhance-prompt \
  -H "Content-Type: application/json" \
  -d '{"prompt": "a cat", "style": "photorealistic"}'
```

## Aspect Ratios

| Ratio | Use Case | Gemini Resolution |
|-------|----------|-------------------|
| `1:1` | Square, social media | 4096x4096 |
| `16:9` | Widescreen (default) | 5504x3072 |
| `9:16` | Mobile, stories | 3072x5504 |
| `4:3` | Standard | 4736x3552 |
| `3:2` | Classic photo | 4992x3328 |
| `21:9` | Ultrawide, cinematic | 5504x2368 |

## Prompt Styles

20 built-in styles for prompt enhancement:

`none` `photorealistic` `cinematic` `anime` `oil_painting` `watercolor` `sketch` `3d_render` `product` `portrait` `landscape` `illustration` `digital_art` `infographic` `webdesign` `logo` `architecture` `fashion` `food` `abstract`

## MCP Server (Claude Code Integration)

Enable AI-assisted image generation directly from Claude Code.

### Setup

```bash
cd imagemaker-mcp
npm install && npm run build
```

Add to `~/.claude/mcp_servers.json`:

```json
{
  "mcpServers": {
    "imagemaker": {
      "command": "node",
      "args": ["/path/to/imagemaker/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "http://localhost:35353",
        "IMAGEMAKER_AUTH_USER": "user",
        "IMAGEMAKER_AUTH_PASS": "pass"
      }
    }
  }
}
```

### Available MCP Tools

| Tool | Description |
|------|-------------|
| `generate_image` | Generate 4K images with Gemini or Flux |
| `enhance_prompt` | AI-powered prompt optimization |
| `list_images` | Browse gallery with search |
| `get_image` | Get image details |
| `download_image` | Download to local filesystem |
| `upload_image` | Upload reference images |
| `delete_image` | Remove images |
| `list_models` | Available AI models |
| `list_styles` | Prompt enhancement styles |

See [imagemaker-mcp/README.md](imagemaker-mcp/README.md) for full documentation.

## Deployment

### Systemd Service

```ini
[Unit]
Description=ImageMaker
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/imagemaker/nodejs-app
Environment="NODE_ENV=production"
Environment="PORT=35353"
Environment="GEMINI_API_KEY=..."
Environment="REPLICATE_API_TOKEN=..."
Environment="ANTHROPIC_API_KEY=..."
ExecStart=/usr/bin/npm run start
Restart=always

[Install]
WantedBy=multi-user.target
```

### Nginx Reverse Proxy

```nginx
server {
    listen 443 ssl;
    server_name images.example.com;

    location / {
        proxy_pass http://127.0.0.1:35353;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 50M;
    }
}
```

## Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: React 19, Chakra UI, Vite
- **AI**: Google Gemini 3 Pro, Replicate Flux, Anthropic Claude
- **MCP**: Model Context Protocol for Claude Code integration

## Security Notes

- Never commit `.env` files (already in `.gitignore`)
- Use environment variables for all API keys
- Enable HTTP Basic Auth for public deployments
- Rotate API keys if accidentally exposed

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

Built with AI, for AI workflows.

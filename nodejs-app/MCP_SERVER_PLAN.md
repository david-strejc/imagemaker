# MCP Server Plan for Image Generator

## Project Overview

### Goal
Create an MCP (Model Context Protocol) server that allows Claude to interact with the Image Generator API. This enables AI-assisted image generation, prompt enhancement, image modification using reference images, and local file management.

### Architecture
```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Claude Code   │────▶│   MCP Server    │────▶│  Backend API    │
│   (Client)      │     │  (imagemaker)   │     │ images.apertia.ai│
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │  Local Files    │
                        │ (downloads/     │
                        │  uploads)       │
                        └─────────────────┘
```

---

## Part 1: Environment Variables

### MCP Server Environment Variables

These variables configure the MCP server to connect to the backend API:

```bash
# Backend API URL (required)
# The base URL of the image generator backend
IMAGEMAKER_API_URL=https://images.apertia.ai

# Basic Auth credentials (required)
# Username for HTTP Basic Authentication
IMAGEMAKER_AUTH_USER=apertia

# Password for HTTP Basic Authentication
IMAGEMAKER_AUTH_PASS=obrazkujeme88

# Local download directory (optional)
# Where downloaded images will be saved
# Default: /tmp/imagemaker-downloads
IMAGEMAKER_DOWNLOAD_DIR=/tmp/imagemaker-downloads

# Request timeout in milliseconds (optional)
# How long to wait for image generation (can take 30-60s for 4K)
# Default: 120000 (2 minutes)
IMAGEMAKER_TIMEOUT=120000
```

---

## Part 2: Current Backend API Endpoints

### Existing Endpoints

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/health` | Health check | - | `{status, timestamp}` |
| GET | `/api/models` | List available models | - | `{models: [...]}` |
| GET | `/api/images` | List images (paginated) | Query: `page`, `perPage` | `{items, page, perPage, total, totalPages, hasNext, hasPrev}` |
| POST | `/api/generate/gemini` | Generate with Gemini (4K) | `{prompt, aspectRatio, referenceImage?}` | `{success, filename, url, compressedUrl, model, prompt, aspectRatio}` |
| POST | `/api/generate/replicate` | Generate with Replicate | `{prompt, aspectRatio}` | `{success, filename, url, compressedUrl, model, prompt, aspectRatio}` |
| POST | `/api/enhance-prompt` | Enhance prompt with AI | `{prompt, style?}` | Enhanced prompt string |
| DELETE | `/api/images/:filename` | Delete an image | - | `{success}` |
| GET | `/images/:filename` | Serve image file | - | Image binary |

### Current Image Object Structure
```javascript
{
  filename: "20251208063218_a_cute_cat_playing_with_yarn.jpg",
  url: "/images/20251208063218_a_cute_cat_playing_with_yarn.jpg",
  compressedUrl: "/images/20251208063218_a_cute_cat_playing_with_yarn_compressed.jpg",
  prompt: "a cute cat playing with yarn"
}
```

### Current Prompt Styles (in promptService.js)
- `none` - Default detailed prompt
- `photorealistic` - Camera, lighting, composition details
- `infographic` - Data visualization, clean layout
- `webdesign` - UI elements, modern interface
- `logo` - Minimalist, scalable design
- `product` - Commercial photography style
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

---

## Part 3: Backend Enhancements Required

### 3.1 Add Image ID System

**File:** `src/services/galleryService.js`

**Current behavior:** Images are identified only by filename.

**Required change:** Parse the filename to extract a unique ID based on timestamp.

**Image ID format:** The timestamp prefix of the filename (e.g., `20251208063218`)

```javascript
// Add function to parse image ID from filename
export const parseImageId = (filename) => {
  // Filename format: 20251208063218_prompt_text.jpg
  const match = filename.match(/^(\d{14})_/)
  return match ? match[1] : null
}

// Add function to find image by ID
export const findImageById = async (uploadDir, imageId) => {
  const files = await fs.readdir(uploadDir)
  const imageFile = files.find(f => f.startsWith(imageId) && !f.includes('_compressed'))
  if (!imageFile) return null

  return {
    id: imageId,
    filename: imageFile,
    url: `/images/${imageFile}`,
    compressedUrl: `/images/${imageFile.replace(/(\.\w+)$/, '_compressed.jpg')}`,
    prompt: extractPromptFromFilename(imageFile),
    createdAt: parseTimestampFromId(imageId)
  }
}

// Add function to extract prompt from filename
const extractPromptFromFilename = (filename) => {
  // Remove timestamp prefix and extension, replace underscores with spaces
  return filename
    .replace(/^\d{14}_/, '')
    .replace(/(_compressed)?\.jpg$/, '')
    .replace(/_/g, ' ')
}

// Add function to parse timestamp from ID
const parseTimestampFromId = (id) => {
  // ID format: YYYYMMDDHHmmss
  const year = id.substring(0, 4)
  const month = id.substring(4, 6)
  const day = id.substring(6, 8)
  const hour = id.substring(8, 10)
  const minute = id.substring(10, 12)
  const second = id.substring(12, 14)
  return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`)
}
```

### 3.2 Add GET /api/images/:id Endpoint

**File:** `src/routes/imageRoutes.js`

**Purpose:** Get details of a specific image by its ID.

```javascript
// Add this route BEFORE the DELETE route to avoid conflicts
router.get('/images/:id', async (req, res) => {
  try {
    const { id } = req.params
    const image = await findImageById(config.uploadDir, id)

    if (!image) {
      return res.status(404).json({ error: 'Image not found' })
    }

    res.json(image)
  } catch (error) {
    console.error('Error fetching image:', error)
    res.status(500).json({ error: 'Failed to fetch image' })
  }
})
```

### 3.3 Add POST /api/upload Endpoint

**File:** `src/routes/imageRoutes.js`

**Purpose:** Upload a local image to use as reference for image generation.

**Dependencies:** Already have `multer` installed (used for file uploads).

```javascript
import multer from 'multer'

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.uploadDir)
  },
  filename: (req, file, cb) => {
    const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
    const ext = path.extname(file.originalname)
    const name = file.originalname.replace(ext, '').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 50)
    cb(null, `${timestamp}_uploaded_${name}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.'))
    }
  }
})

// Upload endpoint
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' })
    }

    const filename = req.file.filename
    const id = filename.match(/^(\d{14})/)[1]

    // Create compressed version
    await createCompressedVersion(req.file.path)

    res.json({
      success: true,
      id,
      filename,
      url: `/images/${filename}`,
      compressedUrl: `/images/${filename.replace(/(\.\w+)$/, '_compressed.jpg')}`
    })
  } catch (error) {
    console.error('Error uploading image:', error)
    res.status(500).json({ error: error.message || 'Failed to upload image' })
  }
})
```

### 3.4 Add Search Parameter to GET /api/images

**File:** `src/routes/imageRoutes.js` and `src/services/galleryService.js`

**Purpose:** Allow filtering images by prompt text.

**Modify galleryService.js:**
```javascript
export const getPaginatedImages = async (uploadDir, page = 1, perPage = 12, search = null) => {
  await ensureDir(uploadDir)

  let files = await fs.readdir(uploadDir)
  files = files
    .filter((f) => /\.(jpg|jpeg|png|webp|gif)$/i.test(f) && !f.includes('_compressed'))
    .sort((a, b) => b.localeCompare(a)) // newest first

  // Apply search filter if provided
  if (search) {
    const searchLower = search.toLowerCase()
    files = files.filter(f => {
      const prompt = f.replace(/^\d{14}_/, '').replace(/\.\w+$/, '').replace(/_/g, ' ')
      return prompt.toLowerCase().includes(searchLower)
    })
  }

  const total = files.length
  const totalPages = Math.ceil(total / perPage)
  const offset = (page - 1) * perPage
  const pageFiles = files.slice(offset, offset + perPage)

  const items = pageFiles.map((filename) => {
    const id = filename.match(/^(\d{14})/)?.[1] || null
    const prompt = filename.replace(/^\d{14}_/, '').replace(/\.\w+$/, '').slice(0, 50)
    return {
      id,
      filename,
      url: `/images/${filename}`,
      compressedUrl: `/images/${filename.replace(/(\.\w+)$/, '_compressed.jpg')}`,
      prompt,
    }
  })

  return { items, page, perPage, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
}
```

**Modify imageRoutes.js:**
```javascript
router.get('/images', async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1
    const perPage = Math.min(parseInt(req.query.perPage, 10) || 12, 50) // max 50
    const search = req.query.search || null
    const result = await getPaginatedImages(config.uploadDir, page, perPage, search)
    res.json(result)
  } catch (error) {
    console.error('Error fetching images:', error)
    res.status(500).json({ error: 'Failed to fetch images' })
  }
})
```

### 3.5 Add GET /api/styles Endpoint

**File:** `src/routes/promptRoutes.js`

**Purpose:** List available prompt enhancement styles.

```javascript
// Add to promptRoutes.js
import { listPromptStyles } from '../services/promptService.js'

router.get('/styles', (req, res) => {
  const styles = listPromptStyles()
  res.json({ styles })
})
```

**Note:** The `listPromptStyles()` function already exists in promptService.js.

### 3.6 Update Image Response to Include ID

**File:** `src/services/imageService.js`

**Purpose:** Include image ID in generation response.

```javascript
// In generateWithGemini and generateWithReplicate functions
// Change the return statement to include id:

const id = filename.match(/^(\d{14})/)?.[1] || null

return {
  id,  // ADD THIS
  filename,
  url: `/images/${filename}`,
  compressedUrl: `/images/${filename.replace('.jpg', '_compressed.jpg')}`,
  model: 'gemini', // or 'replicate'
  prompt,
  aspectRatio: safeAspect,
}
```

---

## Part 4: MCP Server Implementation

### 4.1 Project Structure

```
imagemaker-mcp/
├── package.json
├── tsconfig.json
├── .env.example
├── README.md
├── src/
│   ├── index.ts              # MCP server entry point
│   ├── config.ts             # Configuration from env vars
│   ├── api/
│   │   └── client.ts         # HTTP client for backend API
│   ├── tools/
│   │   ├── index.ts          # Tool registry
│   │   ├── enhance-prompt.ts
│   │   ├── generate-image.ts
│   │   ├── list-images.ts
│   │   ├── get-image.ts
│   │   ├── download-image.ts
│   │   ├── upload-image.ts
│   │   ├── delete-image.ts
│   │   ├── list-models.ts
│   │   └── list-styles.ts
│   └── types/
│       └── index.ts          # TypeScript type definitions
└── dist/                     # Compiled JavaScript (generated)
```

### 4.2 package.json

```json
{
  "name": "imagemaker-mcp",
  "version": "1.0.0",
  "description": "MCP Server for Image Generator API",
  "main": "dist/index.js",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "node-fetch": "^3.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}
```

### 4.3 tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "declaration": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 4.4 src/config.ts

```typescript
// Configuration loaded from environment variables

export interface Config {
  apiUrl: string
  authUser: string
  authPass: string
  downloadDir: string
  timeout: number
}

export const config: Config = {
  apiUrl: process.env.IMAGEMAKER_API_URL || 'https://images.apertia.ai',
  authUser: process.env.IMAGEMAKER_AUTH_USER || '',
  authPass: process.env.IMAGEMAKER_AUTH_PASS || '',
  downloadDir: process.env.IMAGEMAKER_DOWNLOAD_DIR || '/tmp/imagemaker-downloads',
  timeout: parseInt(process.env.IMAGEMAKER_TIMEOUT || '120000', 10)
}

// Validate required config
export const validateConfig = (): void => {
  if (!config.authUser || !config.authPass) {
    throw new Error('IMAGEMAKER_AUTH_USER and IMAGEMAKER_AUTH_PASS are required')
  }
}
```

### 4.5 src/types/index.ts

```typescript
// Type definitions for API responses and tool parameters

export interface Image {
  id: string
  filename: string
  url: string
  compressedUrl: string
  prompt: string
  createdAt?: Date
}

export interface ImageListResponse {
  items: Image[]
  page: number
  perPage: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface GenerateImageResponse {
  success: boolean
  id: string
  filename: string
  url: string
  compressedUrl: string
  model: string
  prompt: string
  aspectRatio: string
}

export interface Model {
  id: string
  name: string
  provider: string
  description: string
}

export interface Style {
  id: string
  description: string
}

export type AspectRatio = '1:1' | '4:3' | '3:2' | '16:9' | '9:16' | '2:3' | '3:4' | '4:5' | '5:4' | '21:9'

export type StyleName =
  | 'none' | 'photorealistic' | 'infographic' | 'webdesign' | 'logo'
  | 'product' | 'portrait' | 'landscape' | 'illustration' | 'digital_art'
  | 'anime' | 'oil_painting' | 'watercolor' | 'sketch' | '3d_render'
  | 'cinematic' | 'architecture' | 'fashion' | 'food' | 'abstract'

export type ModelName = 'gemini' | 'replicate'
```

### 4.6 src/api/client.ts

```typescript
// HTTP client for backend API with Basic Auth

import { config } from '../config.js'
import type {
  Image,
  ImageListResponse,
  GenerateImageResponse,
  Model,
  Style
} from '../types/index.js'

const getAuthHeader = (): string => {
  const credentials = Buffer.from(`${config.authUser}:${config.authPass}`).toString('base64')
  return `Basic ${credentials}`
}

const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = `${config.apiUrl}${endpoint}`

  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': getAuthHeader(),
      'Content-Type': 'application/json',
      ...options.headers,
    },
    signal: AbortSignal.timeout(config.timeout)
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`API Error ${response.status}: ${error}`)
  }

  return response.json() as Promise<T>
}

// API Methods

export const listImages = async (
  page: number = 1,
  perPage: number = 12,
  search?: string
): Promise<ImageListResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    perPage: perPage.toString()
  })
  if (search) params.set('search', search)

  return apiRequest<ImageListResponse>(`/api/images?${params}`)
}

export const getImage = async (id: string): Promise<Image> => {
  return apiRequest<Image>(`/api/images/${id}`)
}

export const generateImage = async (
  prompt: string,
  model: 'gemini' | 'replicate' = 'gemini',
  aspectRatio: string = '16:9',
  referenceImage?: string
): Promise<GenerateImageResponse> => {
  const body: Record<string, string> = { prompt, aspectRatio }
  if (referenceImage) body.referenceImage = referenceImage

  return apiRequest<GenerateImageResponse>(`/api/generate/${model}`, {
    method: 'POST',
    body: JSON.stringify(body)
  })
}

export const enhancePrompt = async (
  prompt: string,
  style: string = 'none'
): Promise<string> => {
  const response = await apiRequest<{ enhanced: string }>('/api/enhance-prompt', {
    method: 'POST',
    body: JSON.stringify({ prompt, style })
  })
  return response.enhanced
}

export const deleteImage = async (id: string): Promise<void> => {
  // First get the image to find filename
  const image = await getImage(id)
  await apiRequest(`/api/images/${image.filename}`, { method: 'DELETE' })
}

export const uploadImage = async (
  imageData: Buffer,
  filename: string
): Promise<GenerateImageResponse> => {
  const formData = new FormData()
  formData.append('image', new Blob([imageData]), filename)

  const response = await fetch(`${config.apiUrl}/api/upload`, {
    method: 'POST',
    headers: {
      'Authorization': getAuthHeader()
    },
    body: formData,
    signal: AbortSignal.timeout(config.timeout)
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Upload Error ${response.status}: ${error}`)
  }

  return response.json()
}

export const downloadImage = async (
  imageUrl: string,
  compressed: boolean = false
): Promise<Buffer> => {
  const url = compressed
    ? imageUrl.replace(/(\.\w+)$/, '_compressed.jpg')
    : imageUrl

  const response = await fetch(`${config.apiUrl}${url}`, {
    headers: { 'Authorization': getAuthHeader() },
    signal: AbortSignal.timeout(config.timeout)
  })

  if (!response.ok) {
    throw new Error(`Download Error ${response.status}`)
  }

  return Buffer.from(await response.arrayBuffer())
}

export const listModels = async (): Promise<{ models: Model[] }> => {
  return apiRequest<{ models: Model[] }>('/api/models')
}

export const listStyles = async (): Promise<{ styles: Style[] }> => {
  return apiRequest<{ styles: Style[] }>('/api/styles')
}
```

### 4.7 src/tools/enhance-prompt.ts

```typescript
// Tool: enhance_prompt
// Enhances a basic prompt into a detailed image generation prompt

import { z } from 'zod'
import { enhancePrompt as apiEnhancePrompt } from '../api/client.js'

export const enhancePromptSchema = z.object({
  prompt: z.string().describe('The basic prompt to enhance'),
  style: z.enum([
    'none', 'photorealistic', 'infographic', 'webdesign', 'logo',
    'product', 'portrait', 'landscape', 'illustration', 'digital_art',
    'anime', 'oil_painting', 'watercolor', 'sketch', '3d_render',
    'cinematic', 'architecture', 'fashion', 'food', 'abstract'
  ]).optional().default('none').describe('Style preset for the prompt')
})

export type EnhancePromptInput = z.infer<typeof enhancePromptSchema>

export const enhancePromptTool = {
  name: 'enhance_prompt',
  description: 'Enhance a basic prompt into a detailed, optimized prompt for AI image generation. Use style presets for specific types of images.',
  inputSchema: {
    type: 'object',
    properties: {
      prompt: {
        type: 'string',
        description: 'The basic prompt to enhance (e.g., "cat playing")'
      },
      style: {
        type: 'string',
        enum: [
          'none', 'photorealistic', 'infographic', 'webdesign', 'logo',
          'product', 'portrait', 'landscape', 'illustration', 'digital_art',
          'anime', 'oil_painting', 'watercolor', 'sketch', '3d_render',
          'cinematic', 'architecture', 'fashion', 'food', 'abstract'
        ],
        description: 'Style preset (default: none)'
      }
    },
    required: ['prompt']
  },
  handler: async (input: EnhancePromptInput) => {
    const enhanced = await apiEnhancePrompt(input.prompt, input.style)
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            original: input.prompt,
            style: input.style,
            enhanced
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.8 src/tools/generate-image.ts

```typescript
// Tool: generate_image
// Generate a new image using AI

import { z } from 'zod'
import { generateImage as apiGenerateImage, getImage } from '../api/client.js'
import * as fs from 'fs/promises'
import * as path from 'path'

export const generateImageSchema = z.object({
  prompt: z.string().describe('The image generation prompt'),
  model: z.enum(['gemini', 'replicate']).optional().default('gemini')
    .describe('Model to use: gemini (4K resolution) or replicate (Flux)'),
  aspect_ratio: z.enum(['1:1', '4:3', '3:2', '16:9', '9:16', '2:3', '3:4', '4:5', '5:4', '21:9'])
    .optional().default('16:9').describe('Image aspect ratio'),
  reference_image_id: z.string().optional()
    .describe('ID of existing image to use as reference (Gemini only)')
})

export type GenerateImageInput = z.infer<typeof generateImageSchema>

export const generateImageTool = {
  name: 'generate_image',
  description: 'Generate a new AI image. Use Gemini for 4K high-resolution images, or Replicate (Flux) for fast generation. Can use a reference image for style transfer with Gemini.',
  inputSchema: {
    type: 'object',
    properties: {
      prompt: {
        type: 'string',
        description: 'The image generation prompt (be detailed for best results)'
      },
      model: {
        type: 'string',
        enum: ['gemini', 'replicate'],
        description: 'gemini = 4K resolution (default), replicate = Flux model'
      },
      aspect_ratio: {
        type: 'string',
        enum: ['1:1', '4:3', '3:2', '16:9', '9:16', '2:3', '3:4', '4:5', '5:4', '21:9'],
        description: 'Image aspect ratio (default: 16:9)'
      },
      reference_image_id: {
        type: 'string',
        description: 'ID of existing image to use as style reference (Gemini only)'
      }
    },
    required: ['prompt']
  },
  handler: async (input: GenerateImageInput) => {
    let referenceImage: string | undefined

    // If reference image provided, fetch and convert to base64
    if (input.reference_image_id && input.model === 'gemini') {
      const refImage = await getImage(input.reference_image_id)
      const response = await fetch(`${process.env.IMAGEMAKER_API_URL}${refImage.url}`, {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${process.env.IMAGEMAKER_AUTH_USER}:${process.env.IMAGEMAKER_AUTH_PASS}`).toString('base64')}`
        }
      })
      const buffer = Buffer.from(await response.arrayBuffer())
      referenceImage = `data:image/jpeg;base64,${buffer.toString('base64')}`
    }

    const result = await apiGenerateImage(
      input.prompt,
      input.model,
      input.aspect_ratio,
      referenceImage
    )

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            success: true,
            image_id: result.id,
            filename: result.filename,
            url: `${process.env.IMAGEMAKER_API_URL}${result.url}`,
            compressed_url: `${process.env.IMAGEMAKER_API_URL}${result.compressedUrl}`,
            model: result.model,
            prompt: result.prompt,
            aspect_ratio: result.aspectRatio
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.9 src/tools/list-images.ts

```typescript
// Tool: list_images
// List generated images with pagination and search

import { z } from 'zod'
import { listImages as apiListImages } from '../api/client.js'

export const listImagesSchema = z.object({
  page: z.number().optional().default(1).describe('Page number'),
  per_page: z.number().optional().default(12).describe('Items per page (max 50)'),
  search: z.string().optional().describe('Search in prompt text')
})

export type ListImagesInput = z.infer<typeof listImagesSchema>

export const listImagesTool = {
  name: 'list_images',
  description: 'List generated images with pagination. Can search by prompt text.',
  inputSchema: {
    type: 'object',
    properties: {
      page: {
        type: 'number',
        description: 'Page number (default: 1)'
      },
      per_page: {
        type: 'number',
        description: 'Items per page, max 50 (default: 12)'
      },
      search: {
        type: 'string',
        description: 'Search filter for prompt text'
      }
    },
    required: []
  },
  handler: async (input: ListImagesInput) => {
    const result = await apiListImages(
      input.page,
      Math.min(input.per_page, 50),
      input.search
    )

    const images = result.items.map(img => ({
      id: img.id,
      prompt: img.prompt,
      url: `${process.env.IMAGEMAKER_API_URL}${img.url}`
    }))

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            images,
            pagination: {
              page: result.page,
              per_page: result.perPage,
              total: result.total,
              total_pages: result.totalPages,
              has_next: result.hasNext,
              has_prev: result.hasPrev
            }
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.10 src/tools/get-image.ts

```typescript
// Tool: get_image
// Get details of a specific image

import { z } from 'zod'
import { getImage as apiGetImage } from '../api/client.js'

export const getImageSchema = z.object({
  image_id: z.string().describe('The image ID')
})

export type GetImageInput = z.infer<typeof getImageSchema>

export const getImageTool = {
  name: 'get_image',
  description: 'Get details of a specific image by its ID.',
  inputSchema: {
    type: 'object',
    properties: {
      image_id: {
        type: 'string',
        description: 'The image ID (timestamp format, e.g., 20251208063218)'
      }
    },
    required: ['image_id']
  },
  handler: async (input: GetImageInput) => {
    const image = await apiGetImage(input.image_id)

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            id: image.id,
            filename: image.filename,
            prompt: image.prompt,
            url: `${process.env.IMAGEMAKER_API_URL}${image.url}`,
            compressed_url: `${process.env.IMAGEMAKER_API_URL}${image.compressedUrl}`,
            created_at: image.createdAt
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.11 src/tools/download-image.ts

```typescript
// Tool: download_image
// Download an image to local filesystem

import { z } from 'zod'
import { getImage, downloadImage as apiDownloadImage } from '../api/client.js'
import { config } from '../config.js'
import * as fs from 'fs/promises'
import * as path from 'path'

export const downloadImageSchema = z.object({
  image_id: z.string().describe('The image ID to download'),
  output_path: z.string().optional().describe('Custom output directory'),
  compressed: z.boolean().optional().default(false).describe('Download compressed version')
})

export type DownloadImageInput = z.infer<typeof downloadImageSchema>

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
  handler: async (input: DownloadImageInput) => {
    // Get image details
    const image = await getImage(input.image_id)

    // Determine output directory
    const outputDir = input.output_path || config.downloadDir
    await fs.mkdir(outputDir, { recursive: true })

    // Download image
    const imageData = await apiDownloadImage(image.url, input.compressed)

    // Determine filename
    const filename = input.compressed
      ? image.filename.replace(/(\.\w+)$/, '_compressed.jpg')
      : image.filename

    const localPath = path.join(outputDir, filename)

    // Save to disk
    await fs.writeFile(localPath, imageData)

    const stats = await fs.stat(localPath)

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
    }
  }
}
```

### 4.12 src/tools/upload-image.ts

```typescript
// Tool: upload_image
// Upload a local image to the server

import { z } from 'zod'
import { uploadImage as apiUploadImage } from '../api/client.js'
import * as fs from 'fs/promises'
import * as path from 'path'

export const uploadImageSchema = z.object({
  file_path: z.string().describe('Path to local image file')
})

export type UploadImageInput = z.infer<typeof uploadImageSchema>

export const uploadImageTool = {
  name: 'upload_image',
  description: 'Upload a local image to the server for use as a reference in image generation.',
  inputSchema: {
    type: 'object',
    properties: {
      file_path: {
        type: 'string',
        description: 'Absolute path to the local image file'
      }
    },
    required: ['file_path']
  },
  handler: async (input: UploadImageInput) => {
    // Read local file
    const imageData = await fs.readFile(input.file_path)
    const filename = path.basename(input.file_path)

    // Upload to server
    const result = await apiUploadImage(imageData, filename)

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            success: true,
            image_id: result.id,
            filename: result.filename,
            url: `${process.env.IMAGEMAKER_API_URL}${result.url}`,
            message: 'Image uploaded. Use this image_id as reference_image_id in generate_image.'
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.13 src/tools/delete-image.ts

```typescript
// Tool: delete_image
// Delete an image from the server

import { z } from 'zod'
import { deleteImage as apiDeleteImage } from '../api/client.js'

export const deleteImageSchema = z.object({
  image_id: z.string().describe('The image ID to delete')
})

export type DeleteImageInput = z.infer<typeof deleteImageSchema>

export const deleteImageTool = {
  name: 'delete_image',
  description: 'Delete an image from the server. This action cannot be undone.',
  inputSchema: {
    type: 'object',
    properties: {
      image_id: {
        type: 'string',
        description: 'The image ID to delete'
      }
    },
    required: ['image_id']
  },
  handler: async (input: DeleteImageInput) => {
    await apiDeleteImage(input.image_id)

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            success: true,
            message: `Image ${input.image_id} deleted successfully`
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.14 src/tools/list-models.ts

```typescript
// Tool: list_models
// List available image generation models

import { listModels as apiListModels } from '../api/client.js'

export const listModelsTool = {
  name: 'list_models',
  description: 'List available image generation models and their capabilities.',
  inputSchema: {
    type: 'object',
    properties: {},
    required: []
  },
  handler: async () => {
    const result = await apiListModels()

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            models: result.models.map(m => ({
              id: m.id,
              name: m.name,
              provider: m.provider,
              description: m.description
            }))
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.15 src/tools/list-styles.ts

```typescript
// Tool: list_styles
// List available prompt enhancement styles

import { listStyles as apiListStyles } from '../api/client.js'

export const listStylesTool = {
  name: 'list_styles',
  description: 'List available prompt enhancement styles for use with enhance_prompt.',
  inputSchema: {
    type: 'object',
    properties: {},
    required: []
  },
  handler: async () => {
    const result = await apiListStyles()

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            styles: result.styles
          }, null, 2)
        }
      ]
    }
  }
}
```

### 4.16 src/tools/index.ts

```typescript
// Tool registry - exports all tools

export { enhancePromptTool } from './enhance-prompt.js'
export { generateImageTool } from './generate-image.js'
export { listImagesTool } from './list-images.js'
export { getImageTool } from './get-image.js'
export { downloadImageTool } from './download-image.js'
export { uploadImageTool } from './upload-image.js'
export { deleteImageTool } from './delete-image.js'
export { listModelsTool } from './list-models.js'
export { listStylesTool } from './list-styles.js'

export const allTools = [
  enhancePromptTool,
  generateImageTool,
  listImagesTool,
  getImageTool,
  downloadImageTool,
  uploadImageTool,
  deleteImageTool,
  listModelsTool,
  listStylesTool
]
```

### 4.17 src/index.ts (Main Entry Point)

```typescript
#!/usr/bin/env node

// MCP Server for Image Generator API

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'

import { validateConfig } from './config.js'
import { allTools } from './tools/index.js'

// Validate configuration
validateConfig()

// Create MCP server
const server = new Server(
  {
    name: 'imagemaker-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
)

// Handle list_tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: allTools.map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema
    }))
  }
})

// Handle call_tool request
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params

  const tool = allTools.find(t => t.name === name)
  if (!tool) {
    throw new Error(`Unknown tool: ${name}`)
  }

  try {
    return await tool.handler(args as any)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ error: message }, null, 2)
        }
      ],
      isError: true
    }
  }
})

// Start server
const transport = new StdioServerTransport()
server.connect(transport).catch(console.error)

console.error('ImageMaker MCP Server started')
```

---

## Part 5: Claude Code Configuration

### 5.1 Add MCP Server to Claude Code

Add to `~/.claude.json` or `~/.claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "imagemaker": {
      "command": "node",
      "args": ["/path/to/imagemaker-mcp/dist/index.js"],
      "env": {
        "IMAGEMAKER_API_URL": "https://images.apertia.ai",
        "IMAGEMAKER_AUTH_USER": "apertia",
        "IMAGEMAKER_AUTH_PASS": "obrazkujeme88",
        "IMAGEMAKER_DOWNLOAD_DIR": "/tmp/imagemaker-downloads"
      }
    }
  }
}
```

### 5.2 Alternative: NPX Installation

If published to npm:

```json
{
  "mcpServers": {
    "imagemaker": {
      "command": "npx",
      "args": ["-y", "imagemaker-mcp"],
      "env": {
        "IMAGEMAKER_API_URL": "https://images.apertia.ai",
        "IMAGEMAKER_AUTH_USER": "apertia",
        "IMAGEMAKER_AUTH_PASS": "obrazkujeme88"
      }
    }
  }
}
```

---

## Part 6: Implementation Checklist

### Phase 1: Backend Enhancements
- [ ] Add `parseImageId()` function to galleryService.js
- [ ] Add `findImageById()` function to galleryService.js
- [ ] Add `GET /api/images/:id` endpoint to imageRoutes.js
- [ ] Add `POST /api/upload` endpoint with multer to imageRoutes.js
- [ ] Add `search` parameter to `GET /api/images` endpoint
- [ ] Update `getPaginatedImages()` to support search
- [ ] Add `GET /api/styles` endpoint to promptRoutes.js
- [ ] Update generate functions to return `id` in response
- [ ] Test all new endpoints locally
- [ ] Deploy backend updates to server

### Phase 2: MCP Server Setup
- [ ] Create `imagemaker-mcp` directory
- [ ] Initialize npm project with package.json
- [ ] Create tsconfig.json
- [ ] Install dependencies (@modelcontextprotocol/sdk, node-fetch, typescript)
- [ ] Create src/config.ts
- [ ] Create src/types/index.ts
- [ ] Create src/api/client.ts

### Phase 3: MCP Tools Implementation
- [ ] Create src/tools/enhance-prompt.ts
- [ ] Create src/tools/generate-image.ts
- [ ] Create src/tools/list-images.ts
- [ ] Create src/tools/get-image.ts
- [ ] Create src/tools/download-image.ts
- [ ] Create src/tools/upload-image.ts
- [ ] Create src/tools/delete-image.ts
- [ ] Create src/tools/list-models.ts
- [ ] Create src/tools/list-styles.ts
- [ ] Create src/tools/index.ts
- [ ] Create src/index.ts (main entry)

### Phase 4: Build and Test
- [ ] Build TypeScript: `npm run build`
- [ ] Test MCP server standalone
- [ ] Add to Claude Code configuration
- [ ] Test each tool with Claude:
  - [ ] list_models
  - [ ] list_styles
  - [ ] enhance_prompt
  - [ ] generate_image (gemini)
  - [ ] generate_image (replicate)
  - [ ] generate_image (with reference)
  - [ ] list_images
  - [ ] list_images (with search)
  - [ ] get_image
  - [ ] download_image
  - [ ] upload_image
  - [ ] delete_image

### Phase 5: Documentation
- [ ] Create README.md with installation instructions
- [ ] Document all tools and their parameters
- [ ] Add usage examples
- [ ] Add troubleshooting section

---

## Part 7: Usage Examples

### Example 1: Generate a simple image
```
User: Generate an image of a sunset over mountains

Claude:
1. generate_image(prompt="A sunset over mountains", aspect_ratio="16:9")
Result: Image generated with ID 20251208123456
```

### Example 2: Generate with enhanced prompt
```
User: Create a professional product photo of headphones

Claude:
1. enhance_prompt(prompt="headphones", style="product")
   -> "Professional studio photograph of premium over-ear headphones..."
2. generate_image(prompt=enhanced, aspect_ratio="1:1", model="gemini")
Result: 4K product image generated
```

### Example 3: Modify existing image
```
User: Add northern lights to image 20251208063032

Claude:
1. get_image(image_id="20251208063032")
   -> Original prompt: "mountain landscape at sunset"
2. generate_image(
     prompt="Add vibrant green and purple northern lights dancing in the sky",
     reference_image_id="20251208063032",
     model="gemini"
   )
Result: New image with northern lights
```

### Example 4: Find and download images
```
User: Find all cat images and download the first one

Claude:
1. list_images(search="cat")
   -> Found 5 images
2. download_image(image_id="20251208063218", output_path="/home/user/cats/")
Result: Downloaded to /home/user/cats/20251208063218_a_cute_cat.jpg
```

### Example 5: Upload reference and generate
```
User: Use my logo.png as reference for a banner

Claude:
1. upload_image(file_path="/home/user/logo.png")
   -> Uploaded as ID 20251208140000
2. generate_image(
     prompt="Professional website banner with this logo style",
     reference_image_id="20251208140000",
     aspect_ratio="21:9"
   )
Result: Banner generated matching logo style
```

---

## Summary

This plan covers:
1. **Environment configuration** - All required env vars for MCP server
2. **Backend API changes** - 6 modifications to support MCP tools
3. **MCP Server implementation** - Complete TypeScript code for 9 tools
4. **Claude Code integration** - Configuration to add MCP server
5. **Implementation checklist** - Step-by-step tasks
6. **Usage examples** - How Claude will use the tools

The MCP server will enable Claude to:
- Generate high-quality 4K images with Gemini
- Enhance prompts with style presets
- Use existing images as references for new generations
- Search, browse, and manage the image gallery
- Download images to local filesystem
- Upload local images for reference

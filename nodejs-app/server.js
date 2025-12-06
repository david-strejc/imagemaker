import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Replicate from 'replicate';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

dotenv.config({ path: '../.env' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 35353;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Initialize API clients
const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper function to sanitize filename
function sanitizeFilename(prompt) {
  const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const sanitized = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 50);
  return `${timestamp}_${sanitized}.jpg`;
}

// Create compressed version of an image
async function createCompressedVersion(originalPath) {
  const ext = path.extname(originalPath);
  const baseName = path.basename(originalPath, ext);
  const dir = path.dirname(originalPath);
  const compressedPath = path.join(dir, `${baseName}_compressed.jpg`);

  try {
    await sharp(originalPath)
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(compressedPath);
    return compressedPath;
  } catch (error) {
    console.error('Error creating compressed version:', error);
    return null;
  }
}

// Get paginated images
async function getPaginatedImages(page = 1, perPage = 12) {
  const imagesDir = path.join(__dirname, 'public/images');

  try {
    const files = await fs.readdir(imagesDir);
    // Filter out compressed versions from main list
    const imageFiles = files
      .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f) && !f.includes('_compressed'))
      .sort((a, b) => b.localeCompare(a)); // Newest first (timestamp prefix)

    const total = imageFiles.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const items = imageFiles.slice(start, start + perPage);

    // Check for compressed versions
    const itemsWithCompressed = items.map(filename => {
      const ext = path.extname(filename);
      const baseName = path.basename(filename, ext);
      const compressedFilename = `${baseName}_compressed.jpg`;
      const hasCompressed = files.includes(compressedFilename);

      return {
        filename,
        url: `/images/${filename}`,
        compressedUrl: hasCompressed ? `/images/${compressedFilename}` : null,
        prompt: filename.replace(/^\d+_/, '').replace(/\.(jpg|jpeg|png|webp)$/i, '').replace(/_/g, ' ')
      };
    });

    return {
      items: itemsWithCompressed,
      page,
      perPage,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    };
  } catch (error) {
    console.error('Error reading images:', error);
    return { items: [], page: 1, perPage, total: 0, totalPages: 0, hasNext: false, hasPrev: false };
  }
}

// Routes

// Get images gallery
app.get('/api/images', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.perPage) || 12;
    const result = await getPaginatedImages(page, perPage);
    res.json(result);
  } catch (error) {
    console.error('Error fetching images:', error);
    res.status(500).json({ error: 'Failed to fetch images' });
  }
});

// Style-specific prompt instructions for Gemini Imagen
const styleInstructions = {
  none: 'Create a detailed, vivid prompt optimized for AI image generation.',
  photorealistic: 'Create a photorealistic prompt with: specific camera (85mm portrait lens, wide-angle), lighting (golden hour, studio, natural), composition details, realistic textures, and mood. Use photography terminology.',
  infographic: 'Create an infographic prompt with: clear data visualization, hierarchical layout, icons and symbols, consistent color scheme, readable typography, clean sections, and professional design elements. Note: verify data accuracy.',
  webdesign: 'Create a web design UI prompt with: modern interface elements, clear navigation, hero sections, card layouts, call-to-action buttons, responsive design hints, and contemporary color palette (gradients welcome).',
  logo: 'Create a logo/icon prompt with: minimalist design, scalable vector style, memorable silhouette, limited color palette (2-3 colors), negative space usage, and brand-appropriate aesthetics.',
  product: 'Create a product photography prompt with: clean background (white/gradient), professional lighting setup, multiple angles hint, reflections, shadows, and commercial appeal.',
  portrait: 'Create a portrait prompt with: subject description, facial expression, lighting style (Rembrandt, butterfly, split), background bokeh, eye-level or specific angle, and emotional mood.',
  landscape: 'Create a landscape prompt with: time of day, weather conditions, foreground/midground/background elements, atmospheric perspective, and sense of scale.',
  illustration: 'Create an illustration prompt with: artistic style reference, line work quality, color palette mood, character design elements, and storytelling composition.',
  digital_art: 'Create a digital art prompt with: specific art movement influence, color theory application, texture details, mood lighting, and creative composition.',
  anime: 'Create an anime/manga prompt with: character design (eyes, hair, proportions), dynamic pose, speed lines or effects, cel-shading hint, and genre-appropriate aesthetics.',
  oil_painting: 'Create an oil painting prompt with: brushstroke style, color mixing, canvas texture, classical composition, and master painter influence (Rembrandt, Monet, Van Gogh style).',
  watercolor: 'Create a watercolor prompt with: wet-on-wet or wet-on-dry technique, color bleeding effects, paper texture, soft edges, and transparent layering.',
  sketch: 'Create a sketch/drawing prompt with: pencil or ink medium, cross-hatching or shading technique, line weight variation, and artistic looseness.',
  '3d_render': 'Create a 3D render prompt with: material properties (metallic, glass, matte), lighting setup (HDRI, three-point), render engine style (Octane, Blender), and geometric precision.',
  cinematic: 'Create a cinematic prompt with: film aspect ratio hint, dramatic lighting, depth of field, color grading style, and movie scene composition.',
  architecture: 'Create an architecture prompt with: building style (modern, classical, brutalist), perspective (eye-level, aerial, worm\'s eye), time of day lighting, and environmental context.',
  fashion: 'Create a fashion prompt with: garment details, fabric textures, model pose, runway or editorial style, and trend-appropriate aesthetics.',
  food: 'Create a food photography prompt with: plating style, garnish details, steam/freshness hints, table setting, and appetizing lighting (backlit, soft diffused).',
  abstract: 'Create an abstract art prompt with: color relationships, geometric or organic shapes, movement and flow, texture contrasts, and emotional expression through form.'
};

// Enhance prompt with Claude Opus
app.post('/api/enhance-prompt', async (req, res) => {
  try {
    const { prompt, style = 'none' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const styleGuide = styleInstructions[style] || styleInstructions.none;

    const message = await anthropic.messages.create({
      model: 'claude-opus-4-5-20251101',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are an expert prompt engineer for AI image generation.

STYLE: ${style.toUpperCase()}
${styleGuide}

USER'S IDEA: ${prompt}

Create an optimized prompt following these best practices:
- Be specific: include subject, composition, action, location, style
- Use camera/photography terms for control: "85mm lens", "low-angle", "golden hour lighting"
- Describe textures, materials, and fine details
- Include mood and atmosphere descriptors
- Keep it 1-3 detailed sentences

IMPORTANT: Respond ONLY with the enhanced prompt itself. No explanations or prefixes.`
        }
      ]
    });

    const enhancedPrompt = message.content[0].text;
    console.log(`Prompt enhanced: ${enhancedPrompt.substring(0, 100)}...`);
    res.json({ enhancedPrompt });
  } catch (error) {
    console.error('Error enhancing prompt:', error);
    res.status(500).json({ error: 'Failed to enhance prompt' });
  }
});

// Generate image with Replicate (Flux)
app.post('/api/generate/replicate', async (req, res) => {
  try {
    const { prompt, aspectRatio = '16:9' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const validRatios = ['1:1', '4:3', '3:2', '16:9', '9:16'];
    if (!validRatios.includes(aspectRatio)) {
      return res.status(400).json({ error: 'Invalid aspect ratio' });
    }

    console.log(`Generating image with Replicate - Prompt: ${prompt}, Aspect Ratio: ${aspectRatio}`);

    const output = await replicate.run('black-forest-labs/flux-1.1-pro-ultra', {
      input: {
        raw: false,
        prompt: prompt,
        aspect_ratio: aspectRatio,
        output_format: 'jpg',
        safety_tolerance: 2,
        image_prompt_strength: 0.1
      }
    });

    // Download the image
    const response = await fetch(output);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Save the original image
    const filename = sanitizeFilename(prompt);
    const filepath = path.join(__dirname, 'public/images', filename);
    await fs.writeFile(filepath, buffer);

    // Create compressed version
    await createCompressedVersion(filepath);
    const compressedFilename = filename.replace('.jpg', '_compressed.jpg');

    res.json({
      success: true,
      filename,
      url: `/images/${filename}`,
      compressedUrl: `/images/${compressedFilename}`,
      model: 'replicate',
      prompt
    });
  } catch (error) {
    console.error('Error generating image with Replicate:', error);

    if (error.message?.includes('NSFW') || error.message?.includes('safety')) {
      return res.status(400).json({ error: 'The generated image was flagged as inappropriate. Please try a different prompt.' });
    }

    res.status(500).json({ error: 'Failed to generate image with Replicate' });
  }
});

// Generate image with Gemini Imagen
app.post('/api/generate/gemini', async (req, res) => {
  try {
    const { prompt, aspectRatio = '16:9', referenceImage } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Validate aspect ratio for Gemini
    const validGeminiRatios = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
    const finalAspectRatio = validGeminiRatios.includes(aspectRatio) ? aspectRatio : '16:9';

    console.log(`Generating image with Gemini 3 Pro - Prompt: ${prompt}, Aspect Ratio: ${finalAspectRatio}, Has Reference: ${!!referenceImage}`);

    // Use Gemini 3 Pro Image with proper config
    const model = genAI.getGenerativeModel({
      model: 'gemini-3-pro-image-preview',
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
      }
    });

    // Build content parts
    const contentParts = [];

    // If reference image provided, add it first
    if (referenceImage) {
      // Strip data URL prefix if present
      const base64Data = referenceImage.replace(/^data:image\/\w+;base64,/, '');
      contentParts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data
        }
      });
      contentParts.push({
        text: `Using the provided reference image as style inspiration, generate a new image with aspect ratio ${finalAspectRatio}. ${prompt}`
      });
    } else {
      contentParts.push({
        text: `Generate an image with aspect ratio ${finalAspectRatio}. ${prompt}`
      });
    }

    const result = await model.generateContent(contentParts);
    const response = await result.response;

    // Extract image from response
    let imageData = null;
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
        imageData = part.inlineData;
        break;
      }
    }

    if (!imageData) {
      throw new Error('No image generated');
    }

    // Convert base64 to buffer and save original
    const buffer = Buffer.from(imageData.data, 'base64');
    const filename = sanitizeFilename(prompt);
    const filepath = path.join(__dirname, 'public/images', filename);
    await fs.writeFile(filepath, buffer);

    // Create compressed version
    await createCompressedVersion(filepath);
    const compressedFilename = filename.replace('.jpg', '_compressed.jpg');

    res.json({
      success: true,
      filename,
      url: `/images/${filename}`,
      compressedUrl: `/images/${compressedFilename}`,
      model: 'gemini',
      prompt
    });
  } catch (error) {
    console.error('Error generating image with Gemini:', error);

    if (error.message?.includes('SAFETY') || error.message?.includes('blocked')) {
      return res.status(400).json({ error: 'The content was flagged by safety filters. Please try a different prompt.' });
    }

    res.status(500).json({ error: `Failed to generate image with Gemini: ${error.message}` });
  }
});

// Get available models
app.get('/api/models', (req, res) => {
  res.json({
    models: [
      {
        id: 'replicate',
        name: 'Flux 1.1 Pro Ultra',
        provider: 'Replicate',
        description: 'High-quality image generation by Black Forest Labs'
      },
      {
        id: 'gemini',
        name: 'Gemini Imagen',
        provider: 'Google',
        description: 'Google\'s latest image generation model'
      }
    ]
  });
});

// Delete image
app.delete('/api/images/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(__dirname, 'public/images', filename);
    await fs.unlink(filepath);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

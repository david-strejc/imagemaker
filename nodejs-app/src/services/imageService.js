import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import { replicateClient, geminiClient } from '../lib/clients.js'
import { config } from '../config/env.js'
import { ensureDir, sanitizeFilename } from '../utils/files.js'

const VALID_RATIOS = ['1:1', '4:3', '3:2', '16:9', '9:16', '2:3', '3:4', '4:5', '5:4', '21:9']

const toBuffer = async (output) => {
  // Replicate may return URL, FileOutput (with stream/url), or list; normalize to Buffer
  if (!output) throw new Error('Empty output from model')
  if (typeof output === 'string') {
    const response = await fetch(output)
    if (!response.ok) throw new Error('Failed to download generated image')
    return Buffer.from(await response.arrayBuffer())
  }
  if (Array.isArray(output)) {
    return toBuffer(output[0])
  }
  // Handle FileOutput object (Replicate SDK v1.4+)
  if (output?.constructor?.name === 'FileOutput') {
    // FileOutput has url() method or toString() that returns the URL
    const url = output.toString()
    if (url && url.startsWith('http')) {
      const response = await fetch(url)
      if (!response.ok) throw new Error('Failed to download generated image')
      return Buffer.from(await response.arrayBuffer())
    }
    // Try blob() method as fallback
    if (typeof output.blob === 'function') {
      const blob = await output.blob()
      return Buffer.from(await blob.arrayBuffer())
    }
  }
  if (typeof output?.read === 'function') {
    const chunk = output.read()
    if (!chunk) throw new Error('Image stream empty')
    return Buffer.from(chunk)
  }
  throw new Error('Unknown output format from model')
}

// Create thumbnail (FullHD equivalent - max 1920px on longest side)
const createThumbnail = async (filepath) => {
  const ext = path.extname(filepath)
  const baseName = path.basename(filepath, ext)
  const dir = path.dirname(filepath)
  const thumbnailPath = path.join(dir, `${baseName}_thumb.jpg`)

  // Resize to max 1920px on longest side while maintaining aspect ratio
  await sharp(filepath)
    .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(thumbnailPath)
  return thumbnailPath
}

// Alias for backward compatibility
const createCompressedVersion = createThumbnail

export const generateWithReplicate = async ({ prompt, aspectRatio }) => {
  if (!prompt) throw new Error('Prompt is required')
  if (!config.replicateToken) throw new Error('REPLICATE_API_TOKEN is not configured')
  const safeAspect = VALID_RATIOS.includes(aspectRatio) ? aspectRatio : '3:2'

  const output = await replicateClient.run(config.replicateModel, {
    input: {
      raw: false,
      prompt,
      aspect_ratio: safeAspect,
      output_format: 'jpg',
      safety_tolerance: 2,
      image_prompt_strength: 0.1,
    },
  })

  const buffer = await toBuffer(output)
  await ensureDir(config.uploadDir)
  const filename = sanitizeFilename(prompt)
  const filepath = path.join(config.uploadDir, filename)
  await fs.writeFile(filepath, buffer)
  await createCompressedVersion(filepath)

  const id = filename.match(/^(\d{14})/)?.[1] || null

  return {
    id,
    filename,
    url: `/images/${filename}`,
    thumbnailUrl: `/images/${filename.replace('.jpg', '_thumb.jpg')}`,
    model: 'replicate',
    prompt,
    aspectRatio: safeAspect,
  }
}

export const generateWithGemini = async ({ prompt, aspectRatio = '16:9', referenceImage }) => {
  if (!prompt) throw new Error('Prompt is required')
  if (!config.geminiKey) throw new Error('GEMINI_API_KEY is not configured')
  const safeAspect = VALID_RATIOS.includes(aspectRatio) ? aspectRatio : '16:9'

  // Build contents array
  const contents = []
  if (referenceImage) {
    const base64 = referenceImage.replace(/^data:image\/\w+;base64,/, '')
    contents.push({
      inlineData: { mimeType: 'image/jpeg', data: base64 },
    })
    contents.push(`Using the provided reference image as style inspiration, generate a new high-resolution image. ${prompt}`)
  } else {
    contents.push(prompt)
  }

  // Use new @google/genai SDK with imageConfig for 4K resolution
  const response = await geminiClient.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: {
        aspectRatio: safeAspect,
        imageSize: '4K',
      },
    },
  })

  // Find image part in response
  const imagePart = response.candidates?.[0]?.content?.parts?.find(
    (part) => part.inlineData?.mimeType?.startsWith('image/')
  )
  if (!imagePart) throw new Error('No image generated')

  const buffer = Buffer.from(imagePart.inlineData.data, 'base64')
  await ensureDir(config.uploadDir)
  const filename = sanitizeFilename(prompt)
  const filepath = path.join(config.uploadDir, filename)
  await fs.writeFile(filepath, buffer)
  await createCompressedVersion(filepath)

  const id = filename.match(/^(\d{14})/)?.[1] || null

  return {
    id,
    filename,
    url: `/images/${filename}`,
    thumbnailUrl: `/images/${filename.replace('.jpg', '_thumb.jpg')}`,
    model: 'gemini',
    prompt,
    aspectRatio: safeAspect,
  }
}

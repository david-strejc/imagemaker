import { Router } from 'express'
import path from 'path'
import multer from 'multer'
import sharp from 'sharp'
import { generateWithGemini, generateWithReplicate } from '../services/imageService.js'
import { getPaginatedImages, findImageById, parseImageId } from '../services/galleryService.js'
import { config } from '../config/env.js'
import { removeFileIfExists, ensureDir } from '../utils/files.js'

const router = Router()

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await ensureDir(config.uploadDir)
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

// Create thumbnail (FullHD equivalent - max 1920px on longest side)
const createThumbnail = async (filepath) => {
  const ext = path.extname(filepath)
  const baseName = path.basename(filepath, ext)
  const dir = path.dirname(filepath)
  const thumbnailPath = path.join(dir, `${baseName}_thumb.jpg`)
  await sharp(filepath)
    .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(thumbnailPath)
  return thumbnailPath
}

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

// Get image by ID (must be BEFORE delete route to avoid conflicts)
// Using Express 5 syntax - validate ID format in handler
router.get('/images/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    // Validate that ID is a 14-digit timestamp
    if (!/^\d{14}$/.test(id)) {
      return next() // Pass to next route (delete by filename)
    }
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

// Upload endpoint
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' })
    }

    const filename = req.file.filename
    const id = parseImageId(filename)

    // Create thumbnail
    await createThumbnail(req.file.path)

    const ext = path.extname(filename)
    const baseName = path.basename(filename, ext)

    res.json({
      success: true,
      id,
      filename,
      url: `/images/${filename}`,
      thumbnailUrl: `/images/${baseName}_thumb.jpg`
    })
  } catch (error) {
    console.error('Error uploading image:', error)
    res.status(500).json({ error: error.message || 'Failed to upload image' })
  }
})

router.post('/generate/replicate', async (req, res) => {
  try {
    const { prompt, aspectRatio = '16:9' } = req.body
    const payload = await generateWithReplicate({ prompt, aspectRatio })
    res.json({ success: true, ...payload })
  } catch (error) {
    console.error('Error generating image with Replicate:', error)
    const message = error.message?.includes('safety')
      ? 'The generated image was flagged as inappropriate. Please try a different prompt.'
      : error.message || 'Failed to generate image with Replicate'
    res.status(400).json({ error: message })
  }
})

router.post('/generate/gemini', async (req, res) => {
  try {
    const { prompt, aspectRatio = '16:9', referenceImage } = req.body
    const payload = await generateWithGemini({ prompt, aspectRatio, referenceImage })
    res.json({ success: true, ...payload })
  } catch (error) {
    console.error('Error generating image with Gemini:', error)
    const message =
      error.message?.includes('SAFETY') || error.message?.includes('blocked')
        ? 'The content was flagged by safety filters. Please try a different prompt.'
        : error.message || 'Failed to generate image with Gemini'
    res.status(400).json({ error: message })
  }
})

router.delete('/images/:filename', async (req, res) => {
  try {
    const { filename } = req.params
    const filepath = path.join(config.uploadDir, filename)
    await removeFileIfExists(filepath)
    const compressed = filename.replace(/(\.\w+)$/, '_compressed.jpg')
    await removeFileIfExists(path.join(config.uploadDir, compressed))
    res.json({ success: true })
  } catch (error) {
    console.error('Error deleting image:', error)
    res.status(500).json({ error: 'Failed to delete image' })
  }
})

router.get('/models', (req, res) => {
  res.json({
    models: [
      { id: 'replicate', name: 'Flux 1.1 Pro Ultra', provider: 'Replicate', description: 'High-quality image generation by Black Forest Labs' },
      { id: 'gemini', name: 'Gemini Imagen', provider: 'Google', description: "Google's latest image generation model" },
    ],
  })
})

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

export default router

import { Router } from 'express'
import path from 'path'
import { generateWithGemini, generateWithReplicate } from '../services/imageService.js'
import { getPaginatedImages } from '../services/galleryService.js'
import { config } from '../config/env.js'
import { removeFileIfExists } from '../utils/files.js'

const router = Router()

router.get('/images', async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1
    const perPage = parseInt(req.query.perPage, 10) || 12
    const result = await getPaginatedImages(config.uploadDir, page, perPage)
    res.json(result)
  } catch (error) {
    console.error('Error fetching images:', error)
    res.status(500).json({ error: 'Failed to fetch images' })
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

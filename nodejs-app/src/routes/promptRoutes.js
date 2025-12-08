import { Router } from 'express'
import { enhancePrompt } from '../services/promptService.js'

const router = Router()

router.post('/enhance-prompt', async (req, res) => {
  try {
    const { prompt, style = 'none' } = req.body
    const enhancedPrompt = await enhancePrompt({ prompt, style })
    res.json({ enhancedPrompt })
  } catch (error) {
    console.error('Error enhancing prompt:', error)
    res.status(400).json({ error: error.message || 'Failed to enhance prompt' })
  }
})

export default router

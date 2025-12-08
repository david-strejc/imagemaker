import fs from 'fs/promises'
import path from 'path'

export const sanitizeFilename = (prompt) => {
  const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
  const sanitized = (prompt || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 50)
  return `${timestamp}_${sanitized || 'image'}.jpg`
}

export const ensureDir = async (dir) => {
  await fs.mkdir(dir, { recursive: true })
}

export const extractPromptFromFilename = (filename) => {
  const withoutTs = filename.replace(/^\d+_/, '')
  const withoutExt = withoutTs.replace(/\.(jpg|jpeg|png|webp)$/i, '')
  return withoutExt.replace(/_/g, ' ').trim()
}

export const removeFileIfExists = async (filepath) => {
  try {
    await fs.unlink(filepath)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

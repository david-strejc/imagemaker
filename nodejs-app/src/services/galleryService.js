import fs from 'fs/promises'
import path from 'path'
import { extractPromptFromFilename } from '../utils/files.js'

const isImage = (filename) => /\.(jpg|jpeg|png|webp)$/i.test(filename)

export const getPaginatedImages = async (imagesDir, page = 1, perPage = 12) => {
  try {
    const files = await fs.readdir(imagesDir).catch(() => [])
    const imageFiles = files
      .filter((f) => isImage(f) && !f.includes('_compressed'))
      .sort((a, b) => b.localeCompare(a))

    const total = imageFiles.length
    const totalPages = Math.ceil(total / perPage) || 1
    const currentPage = Math.min(Math.max(page, 1), totalPages)
    const start = (currentPage - 1) * perPage
    const items = imageFiles.slice(start, start + perPage)

    const itemsWithCompressed = items.map((filename) => {
      const ext = path.extname(filename)
      const baseName = path.basename(filename, ext)
      const compressedFilename = `${baseName}_compressed.jpg`
      const hasCompressed = files.includes(compressedFilename)

      return {
        filename,
        url: `/images/${filename}`,
        compressedUrl: hasCompressed ? `/images/${compressedFilename}` : null,
        prompt: extractPromptFromFilename(filename),
      }
    })

    return {
      items: itemsWithCompressed,
      page: currentPage,
      perPage,
      total,
      totalPages,
      hasNext: currentPage < totalPages,
      hasPrev: currentPage > 1,
    }
  } catch (error) {
    console.error('Error reading images:', error)
    return { items: [], page: 1, perPage, total: 0, totalPages: 0, hasNext: false, hasPrev: false }
  }
}

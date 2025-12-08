import fs from 'fs/promises'
import path from 'path'
import { extractPromptFromFilename, ensureDir } from '../utils/files.js'

const isImage = (filename) => /\.(jpg|jpeg|png|webp|gif)$/i.test(filename)

// Parse image ID (timestamp) from filename
export const parseImageId = (filename) => {
  const match = filename.match(/^(\d{14})_/)
  return match ? match[1] : null
}

// Parse timestamp from ID to Date object
const parseTimestampFromId = (id) => {
  const year = id.substring(0, 4)
  const month = id.substring(4, 6)
  const day = id.substring(6, 8)
  const hour = id.substring(8, 10)
  const minute = id.substring(10, 12)
  const second = id.substring(12, 14)
  return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`)
}

// Find image by ID
export const findImageById = async (uploadDir, imageId) => {
  await ensureDir(uploadDir)
  const files = await fs.readdir(uploadDir)
  const imageFile = files.find(f => f.startsWith(imageId) && !f.includes('_compressed') && !f.includes('_thumb') && isImage(f))
  if (!imageFile) return null

  const ext = path.extname(imageFile)
  const baseName = path.basename(imageFile, ext)
  const thumbnailFilename = `${baseName}_thumb.jpg`
  const hasThumbnail = files.includes(thumbnailFilename)
  // Backward compatibility: check for old _compressed.jpg files
  const compressedFilename = `${baseName}_compressed.jpg`
  const hasCompressed = files.includes(compressedFilename)

  return {
    id: imageId,
    filename: imageFile,
    url: `/images/${imageFile}`,
    thumbnailUrl: hasThumbnail ? `/images/${thumbnailFilename}` : (hasCompressed ? `/images/${compressedFilename}` : null),
    prompt: extractPromptFromFilename(imageFile),
    createdAt: parseTimestampFromId(imageId)
  }
}

export const getPaginatedImages = async (imagesDir, page = 1, perPage = 12, search = null) => {
  try {
    const files = await fs.readdir(imagesDir).catch(() => [])
    let imageFiles = files
      .filter((f) => isImage(f) && !f.includes('_compressed') && !f.includes('_thumb'))
      .sort((a, b) => b.localeCompare(a))

    // Apply search filter if provided
    if (search) {
      const searchLower = search.toLowerCase()
      imageFiles = imageFiles.filter(f => {
        const prompt = extractPromptFromFilename(f)
        return prompt.toLowerCase().includes(searchLower)
      })
    }

    const total = imageFiles.length
    const totalPages = Math.ceil(total / perPage) || 1
    const currentPage = Math.min(Math.max(page, 1), totalPages)
    const start = (currentPage - 1) * perPage
    const items = imageFiles.slice(start, start + perPage)

    const itemsWithThumbnails = items.map((filename) => {
      const ext = path.extname(filename)
      const baseName = path.basename(filename, ext)
      const thumbnailFilename = `${baseName}_thumb.jpg`
      const hasThumbnail = files.includes(thumbnailFilename)
      // Backward compatibility: check for old _compressed.jpg files
      const compressedFilename = `${baseName}_compressed.jpg`
      const hasCompressed = files.includes(compressedFilename)
      const id = parseImageId(filename)

      return {
        id,
        filename,
        url: `/images/${filename}`,
        thumbnailUrl: hasThumbnail ? `/images/${thumbnailFilename}` : (hasCompressed ? `/images/${compressedFilename}` : null),
        prompt: extractPromptFromFilename(filename),
      }
    })

    return {
      items: itemsWithThumbnails,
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

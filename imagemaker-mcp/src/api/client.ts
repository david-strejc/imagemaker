// HTTP client for backend API with Basic Auth

import { config } from '../config.js'
import type {
  Image,
  ImageListResponse,
  GenerateImageResponse,
  UploadImageResponse,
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
  const response = await apiRequest<{ enhancedPrompt: string }>('/api/enhance-prompt', {
    method: 'POST',
    body: JSON.stringify({ prompt, style })
  })
  return response.enhancedPrompt
}

export const deleteImage = async (filename: string): Promise<void> => {
  await apiRequest(`/api/images/${filename}`, { method: 'DELETE' })
}

export const uploadImage = async (
  imageData: Buffer,
  filename: string
): Promise<UploadImageResponse> => {
  const formData = new FormData()
  formData.append('image', new Blob([new Uint8Array(imageData)]), filename)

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

  return response.json() as Promise<UploadImageResponse>
}

export const downloadImage = async (
  imageUrl: string,
  _unused: boolean = false // kept for backward compatibility
): Promise<Buffer> => {
  // imageUrl should be the full path like /images/filename.jpg
  const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${config.apiUrl}${imageUrl}`

  const response = await fetch(fullUrl, {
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

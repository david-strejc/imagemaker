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

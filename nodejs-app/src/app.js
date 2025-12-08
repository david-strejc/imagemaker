import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import routes from './routes/index.js'
import { config } from './config/env.js'
import { ensureDir } from './utils/files.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const createApp = async () => {
  await ensureDir(config.uploadDir)

  const app = express()
  app.use(cors())
  app.use(express.json({ limit: '50mb' }))
  app.use(express.urlencoded({ limit: '50mb', extended: true }))

  app.use('/images', express.static(config.uploadDir))
  app.use(express.static(path.join(__dirname, '../public')))

  app.use(routes)

  // Serve React app in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')))
    app.get('/{*splat}', (req, res) => {
      res.sendFile(path.join(__dirname, '../client/dist/index.html'))
    })
  }

  return app
}

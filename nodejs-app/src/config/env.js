import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load .env from repo root (/imagemaker/.env)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') })

export const config = {
  port: process.env.PORT || 35353,
  uploadDir: path.resolve(__dirname, '../..', 'public/images'),
  replicateModel: process.env.REPLICATE_MODEL || 'black-forest-labs/flux-1.1-pro-ultra',
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-opus-4-5-20251101',
  replicateToken: process.env.REPLICATE_API_TOKEN,
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  geminiKey: process.env.GEMINI_API_KEY,
}

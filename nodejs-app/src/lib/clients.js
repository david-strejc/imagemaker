import Replicate from 'replicate'
import Anthropic from '@anthropic-ai/sdk'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { config } from '../config/env.js'

export const replicateClient = new Replicate({ auth: config.replicateToken })
export const anthropicClient = new Anthropic({ apiKey: config.anthropicKey })
export const geminiClient = new GoogleGenerativeAI(config.geminiKey)

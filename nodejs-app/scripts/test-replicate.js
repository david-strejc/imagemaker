/**
 * Debug script to test Replicate image generation
 */

import { replicateClient } from '../src/lib/clients.js'
import { config } from '../src/config/env.js'

async function main() {
  console.log('Testing Replicate connection...')
  console.log('Model:', config.replicateModel)
  
  try {
    const output = await replicateClient.run(config.replicateModel, {
      input: {
        raw: false,
        prompt: 'A simple red circle on white background, minimalist',
        aspect_ratio: '1:1',
        output_format: 'jpg',
        safety_tolerance: 2,
        image_prompt_strength: 0.1,
      },
    })
    
    console.log('\nOutput type:', typeof output)
    console.log('Output is array:', Array.isArray(output))
    console.log('Output constructor:', output?.constructor?.name)
    
    if (typeof output === 'string') {
      console.log('Output is URL:', output)
    } else if (Array.isArray(output)) {
      console.log('Array length:', output.length)
      console.log('First element type:', typeof output[0])
      console.log('First element:', output[0])
    } else if (output && typeof output === 'object') {
      console.log('Object keys:', Object.keys(output))
      console.log('All properties:', Object.getOwnPropertyNames(output))
      console.log('Prototype methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(output)))
      console.log('Has url?', 'url' in output)
      console.log('Has href?', 'href' in output)
      console.log('toString:', output.toString())
      console.log('String(output):', String(output))
      
      // Try to iterate
      if (typeof output[Symbol.iterator] === 'function') {
        console.log('Is iterable!')
        for (const item of output) {
          console.log('Item:', item)
        }
      }
      
      // Check if it's a URL-like object
      try {
        const url = output.url?.() || output.href || output.toString()
        console.log('Possible URL:', url)
        
        // Try to fetch it
        if (url && url.startsWith('http')) {
          console.log('\nFetching image...')
          const response = await fetch(url)
          console.log('Response status:', response.status)
          const buffer = await response.arrayBuffer()
          console.log('Buffer size:', buffer.byteLength, 'bytes')
        }
      } catch (e) {
        console.log('Error getting URL:', e.message)
      }
    }
    
  } catch (error) {
    console.error('Error:', error.message)
  }
}

main()

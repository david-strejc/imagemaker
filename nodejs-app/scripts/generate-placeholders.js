/**
 * Generate placeholder images from PLACEHOLDER_IMAGES.md specification
 * 
 * Usage:
 *   node scripts/generate-placeholders.js          # Generate all images
 *   node scripts/generate-placeholders.js --test 1 # Test with 1 image
 *   node scripts/generate-placeholders.js --test 3 # Test with 3 images
 */

import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { generateWithReplicate } from '../src/services/imageService.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Map dimensions to aspect ratios
const VALID_RATIOS = ['1:1', '4:3', '3:2', '16:9', '9:16', '2:3', '3:4', '4:5', '5:4', '21:9']

function dimensionToAspectRatio(width, height) {
  const ratio = width / height
  
  // Map to closest valid ratio
  const ratioMap = {
    '1:1': 1,
    '4:3': 4/3,
    '3:2': 3/2,
    '16:9': 16/9,
    '9:16': 9/16,
    '2:3': 2/3,
    '3:4': 3/4,
    '4:5': 4/5,
    '5:4': 5/4,
    '21:9': 21/9,
  }
  
  let closest = '4:3'
  let minDiff = Infinity
  
  for (const [name, value] of Object.entries(ratioMap)) {
    const diff = Math.abs(ratio - value)
    if (diff < minDiff) {
      minDiff = diff
      closest = name
    }
  }
  
  return closest
}

// Parse the markdown file to extract image specifications
function parseMarkdown(content) {
  const images = []
  const lines = content.split('\n')
  
  let inTable = false
  let category = ''
  
  for (const line of lines) {
    // Detect category headers
    if (line.startsWith('## ')) {
      category = line.replace('## ', '').replace(/^\d+\.\s*/, '').trim()
      inTable = false
      continue
    }
    
    // Skip table headers
    if (line.includes('| Image Name |')) {
      inTable = true
      continue
    }
    if (line.includes('|---')) {
      continue
    }
    
    // Parse table rows
    if (inTable && line.startsWith('|') && line.includes('`')) {
      const parts = line.split('|').map(p => p.trim()).filter(Boolean)
      if (parts.length >= 3) {
        const nameMatch = parts[0].match(/`([^`]+)`/)
        const prompt = parts[1]
        const dimMatch = parts[2].match(/(\d+)x(\d+)/)
        
        if (nameMatch && dimMatch) {
          const width = parseInt(dimMatch[1])
          const height = parseInt(dimMatch[2])
          images.push({
            name: nameMatch[1],
            prompt,
            width,
            height,
            aspectRatio: dimensionToAspectRatio(width, height),
            category,
          })
        }
      }
    }
  }
  
  return images
}

// Delay helper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

async function main() {
  // Parse command line args
  const args = process.argv.slice(2)
  let testCount = null
  
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--test' && args[i + 1]) {
      testCount = parseInt(args[i + 1])
    }
  }
  
  // Read and parse the markdown file
  const mdPath = path.resolve(__dirname, '../../PLACEHOLDER_IMAGES.md')
  const content = await fs.readFile(mdPath, 'utf-8')
  let images = parseMarkdown(content)
  
  console.log(`\n📋 Found ${images.length} images to generate\n`)
  
  if (testCount) {
    images = images.slice(0, testCount)
    console.log(`🧪 TEST MODE: Only generating ${testCount} image(s)\n`)
  }
  
  // Output directory for placeholders
  const outputDir = path.resolve(__dirname, '../public/placeholders')
  await fs.mkdir(outputDir, { recursive: true })
  
  // Track results
  const results = {
    success: [],
    failed: [],
  }
  
  // Generate images one at a time
  for (let i = 0; i < images.length; i++) {
    const img = images[i]
    const progress = `[${i + 1}/${images.length}]`
    
    console.log(`${progress} Generating: ${img.name}`)
    console.log(`   Category: ${img.category}`)
    console.log(`   Prompt: ${img.prompt.slice(0, 60)}...`)
    console.log(`   Aspect Ratio: ${img.aspectRatio} (from ${img.width}x${img.height})`)
    
    try {
      const result = await generateWithReplicate({
        prompt: img.prompt,
        aspectRatio: img.aspectRatio,
      })
      
      // Move generated file to placeholders directory with the correct name
      const sourcePath = path.resolve(__dirname, '../public/images', result.filename)
      const targetPath = path.join(outputDir, img.name)
      
      // Read the generated image and save with correct name
      const imageBuffer = await fs.readFile(sourcePath)
      await fs.writeFile(targetPath, imageBuffer)
      
      console.log(`   ✅ Success! Saved to: ${img.name}`)
      console.log(`   📁 Source: ${result.filename}\n`)
      
      results.success.push({
        ...img,
        sourceFile: result.filename,
        outputPath: targetPath,
      })
      
      // Small delay between generations to be nice to the API
      if (i < images.length - 1) {
        console.log('   ⏳ Waiting 2 seconds before next image...\n')
        await delay(2000)
      }
      
    } catch (error) {
      console.log(`   ❌ Failed: ${error.message}\n`)
      results.failed.push({
        ...img,
        error: error.message,
      })
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(60))
  console.log('📊 GENERATION SUMMARY')
  console.log('='.repeat(60))
  console.log(`✅ Success: ${results.success.length}`)
  console.log(`❌ Failed: ${results.failed.length}`)
  
  if (results.failed.length > 0) {
    console.log('\nFailed images:')
    for (const f of results.failed) {
      console.log(`  - ${f.name}: ${f.error}`)
    }
  }
  
  // Save results to JSON
  const resultsPath = path.join(outputDir, '_generation_results.json')
  await fs.writeFile(resultsPath, JSON.stringify(results, null, 2))
  console.log(`\n📄 Results saved to: ${resultsPath}\n`)
}

main().catch(console.error)

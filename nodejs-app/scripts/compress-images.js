#!/usr/bin/env node
/**
 * Script to compress all existing images in the gallery
 * Creates a compressed version (80% quality JPG) for each original
 * Compressed files are saved with _compressed suffix
 */

import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IMAGES_DIR = path.join(__dirname, '../public/images');
const QUALITY = 80; // JPG quality percentage

async function compressImages() {
  console.log('Starting image compression...');
  console.log(`Images directory: ${IMAGES_DIR}`);
  console.log(`Quality: ${QUALITY}%\n`);

  try {
    const files = await fs.readdir(IMAGES_DIR);
    const imageFiles = files.filter(f =>
      /\.(jpg|jpeg|png|webp)$/i.test(f) && !f.includes('_compressed')
    );

    console.log(`Found ${imageFiles.length} original images to process\n`);

    let processed = 0;
    let skipped = 0;
    let errors = 0;

    for (const filename of imageFiles) {
      const originalPath = path.join(IMAGES_DIR, filename);
      const ext = path.extname(filename);
      const baseName = path.basename(filename, ext);
      const compressedFilename = `${baseName}_compressed.jpg`;
      const compressedPath = path.join(IMAGES_DIR, compressedFilename);

      // Check if compressed version already exists
      try {
        await fs.access(compressedPath);
        console.log(`[SKIP] ${filename} - compressed version exists`);
        skipped++;
        continue;
      } catch {
        // Compressed version doesn't exist, proceed
      }

      try {
        const originalStats = await fs.stat(originalPath);
        const originalSize = originalStats.size;

        await sharp(originalPath)
          .jpeg({ quality: QUALITY, mozjpeg: true })
          .toFile(compressedPath);

        const compressedStats = await fs.stat(compressedPath);
        const compressedSize = compressedStats.size;
        const reduction = ((1 - compressedSize / originalSize) * 100).toFixed(1);

        console.log(`[OK] ${filename}`);
        console.log(`     Original: ${(originalSize / 1024).toFixed(1)} KB`);
        console.log(`     Compressed: ${(compressedSize / 1024).toFixed(1)} KB (${reduction}% smaller)\n`);

        processed++;
      } catch (err) {
        console.log(`[ERROR] ${filename}: ${err.message}\n`);
        errors++;
      }
    }

    console.log('='.repeat(50));
    console.log(`Compression complete!`);
    console.log(`  Processed: ${processed}`);
    console.log(`  Skipped: ${skipped}`);
    console.log(`  Errors: ${errors}`);
    console.log(`  Total: ${imageFiles.length}`);

  } catch (err) {
    console.error('Failed to read images directory:', err.message);
    process.exit(1);
  }
}

compressImages();

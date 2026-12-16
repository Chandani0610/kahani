// backend/src/utils/imageOptimizer.js
const sharp = require('sharp');

/**
 * Optimizes and resizes an image buffer using Sharp.
 * - Resizes to max 1200x1200px preserving original aspect ratio (never stretches or enlarges)
 * - Encodes as WebP at 82% quality for optimal visual fidelity and minimal payload
 * - Reduces raw multi-megabyte uploads down to ~80KB-180KB
 *
 * @param {Buffer} inputBuffer - Raw image buffer from Multer or disk
 * @param {Object} options - Optional configuration overrides
 * @returns {Promise<{ buffer: Buffer, mimetype: string, extension: string, size: number }>}
 */
const optimizeImageBuffer = async (inputBuffer, options = {}) => {
  if (!inputBuffer || !Buffer.isBuffer(inputBuffer)) {
    return null;
  }

  const maxWidth = options.maxWidth || 1200;
  const maxHeight = options.maxHeight || 1200;
  const format = options.format || 'webp';
  const quality = options.quality || (format === 'avif' ? 80 : 82);

  try {
    let pipeline = sharp(inputBuffer, { failOnError: false })
      .rotate() // Automatically orient based on EXIF
      .resize({
        width: maxWidth,
        height: maxHeight,
        fit: 'inside',
        withoutEnlargement: true,
      });

    if (format === 'avif') {
      pipeline = pipeline.avif({ quality });
    } else {
      pipeline = pipeline.webp({ quality });
    }

    const optimizedBuffer = await pipeline.toBuffer();

    return {
      buffer: optimizedBuffer,
      mimetype: format === 'avif' ? 'image/avif' : 'image/webp',
      extension: format === 'avif' ? '.avif' : '.webp',
      size: optimizedBuffer.length,
    };
  } catch (error) {
    console.warn('Image optimization warning, falling back to original buffer:', error.message);
    return {
      buffer: inputBuffer,
      mimetype: options.fallbackMimetype || 'image/jpeg',
      extension: '.jpg',
      size: inputBuffer.length,
    };
  }
};

module.exports = {
  optimizeImageBuffer,
};

const sharp = require('sharp');
const { optimizeImageBuffer } = require('../src/utils/imageOptimizer');

describe('Image Optimizer Utility', () => {
  it('should optimize an uncompressed buffer to WebP format', async () => {
    const rawBuffer = await sharp({
      create: {
        width: 200,
        height: 200,
        channels: 3,
        background: { r: 100, g: 150, b: 200 },
      },
    })
      .png()
      .toBuffer();

    const result = await optimizeImageBuffer(rawBuffer, { maxWidth: 100, maxHeight: 100, quality: 80 });

    expect(result).toBeDefined();
    expect(result.mimetype).toBe('image/webp');
    expect(result.extension).toBe('.webp');
    expect(Buffer.isBuffer(result.buffer)).toBe(true);
    expect(result.size).toBeGreaterThan(0);
  });

  it('should return null if input buffer is invalid or missing', async () => {
    const result = await optimizeImageBuffer(null);
    expect(result).toBeNull();
  });
});

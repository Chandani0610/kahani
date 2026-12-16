// scripts/optimize-images.js
/**
 * KahaniLand Automated Asset Optimizer
 * Resizes oversized assets to their display bounds and applies
 * optimal 8-bit PNG palette quantization and MozJPEG compression.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ASSETS_DIR = path.resolve(__dirname, '../src/assets');

function getAllImageFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  fs.readdirSync(dir).forEach(file => {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      getAllImageFiles(full, files);
    } else {
      const ext = path.extname(file).toLowerCase();
      if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
        files.push(full);
      }
    }
  });
  return files;
}

function getOptimizationRules(relPath) {
  const norm = relPath.replace(/\\/g, '/').toLowerCase();

  // Small UI icons
  if (norm.includes('icons/') || norm.includes('menulisticon/')) {
    if (norm.includes('parent.png') || norm.includes('pandu.png')) {
      return { maxWidth: 384, maxHeight: 384, quality: 85, isIcon: true };
    }
    return { maxWidth: 256, maxHeight: 256, quality: 85, isIcon: true };
  }

  // Thumbnails & cards
  if (norm.includes('images/classes/') || norm.includes('welcome/leela.png')) {
    return { maxWidth: 480, maxHeight: 480, quality: 85 };
  }

  if (
    norm.includes('images/nursery.png') ||
    norm.includes('images/lkg.png') ||
    norm.includes('images/ukg.png')
  ) {
    return { maxWidth: 480, maxHeight: 480, quality: 85 };
  }

  // Logos
  if (norm.includes('logo1.png') || norm.includes('kahaniland.png')) {
    return { maxWidth: 720, maxHeight: 480, quality: 88 };
  }

  // Full-screen backgrounds
  if (
    norm.includes('class/class') ||
    norm.includes('games/bg.png') ||
    norm.includes('games/board.png') ||
    norm.includes('games/games.png') ||
    norm.includes('images/background') ||
    norm.includes('images/welcome') ||
    norm.includes('images/lkgwelcome') ||
    norm.includes('images/ukgwelcome') ||
    norm.includes('images/nurserywelcome') ||
    norm.includes('images/nurseryforestwelcome')
  ) {
    const isLandscape = norm.includes('landscape');
    return {
      maxWidth: isLandscape ? 1280 : 768,
      maxHeight: isLandscape ? 800 : 1536,
      quality: 82,
      isBackground: true,
    };
  }

  // Game sprites
  if (norm.includes('games/ant.png') || norm.includes('games/jiraf.png')) {
    return { maxWidth: 384, maxHeight: 384, quality: 85 };
  }

  // General fallback
  return { maxWidth: 1080, maxHeight: 1920, quality: 82 };
}

async function optimizeFile(filePath) {
  const relPath = path.relative(ASSETS_DIR, filePath);
  const origSize = fs.statSync(filePath).size;
  const ext = path.extname(filePath).toLowerCase();

  const rules = getOptimizationRules(relPath);
  const image = sharp(filePath);
  const meta = await image.metadata();

  let pipeline = sharp(filePath);

  // Resize if exceeding maximum dimensions
  const shouldResize =
    (rules.maxWidth && meta.width > rules.maxWidth) ||
    (rules.maxHeight && meta.height > rules.maxHeight);

  if (shouldResize) {
    pipeline = pipeline.resize({
      width: rules.maxWidth || undefined,
      height: rules.maxHeight || undefined,
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  let buffer;
  const isJpegExt = ext === '.jpg' || ext === '.jpeg';

  if (isJpegExt && !meta.hasAlpha) {
    buffer = await pipeline
      .jpeg({
        quality: rules.quality || 82,
        mozjpeg: true,
      })
      .toBuffer();
  } else {
    buffer = await pipeline
      .png({
        quality: rules.quality || 82,
        compressionLevel: 9,
        palette: true,
        effort: 7,
      })
      .toBuffer();
  }

  // Only replace if smaller or if dimensions were resized
  if (buffer.length < origSize || shouldResize) {
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, buffer);
    fs.unlinkSync(filePath);
    fs.renameSync(tmpPath, filePath);
    const saved = origSize - buffer.length;
    return {
      path: relPath,
      origSize,
      newSize: buffer.length,
      saved,
      resized: shouldResize,
      origDim: `${meta.width}x${meta.height}`,
      newDim: shouldResize
        ? `${rules.maxWidth || 'auto'}x${rules.maxHeight || 'auto'}`
        : 'unchanged',
    };
  }

  return {
    path: relPath,
    origSize,
    newSize: origSize,
    saved: 0,
    resized: false,
    origDim: `${meta.width}x${meta.height}`,
    newDim: 'unchanged',
  };
}

async function run() {
  console.log('🚀 Starting KahaniLand asset optimization...\n');
  const files = getAllImageFiles(ASSETS_DIR);
  console.log(`Found ${files.length} assets in src/assets.\n`);

  let totalOrig = 0;
  let totalNew = 0;

  for (const f of files) {
    try {
      const res = await optimizeFile(f);
      totalOrig += res.origSize;
      totalNew += res.newSize;
      const pct =
        res.origSize > 0
          ? (((res.origSize - res.newSize) / res.origSize) * 100).toFixed(1)
          : 0;
      const origKb = (res.origSize / 1024).toFixed(1);
      const newKb = (res.newSize / 1024).toFixed(1);
      console.log(
        `✓ ${res.path.padEnd(35)} ${origKb.padStart(8)} KB -> ${newKb.padStart(
          7,
        )} KB (-${pct}%) ${res.resized ? `[Resized from ${res.origDim}]` : ''}`,
      );
    } catch (err) {
      console.error(`✗ Error optimizing ${f}:`, err.message);
    }
  }

  console.log('\n==================================================');
  console.log(
    `Initial total size:  ${(totalOrig / 1024 / 1024).toFixed(2)} MB`,
  );
  console.log(
    `Optimized total size: ${(totalNew / 1024 / 1024).toFixed(2)} MB`,
  );
  console.log(
    `Total saved:          ${((totalOrig - totalNew) / 1024 / 1024).toFixed(
      2,
    )} MB (-${(((totalOrig - totalNew) / totalOrig) * 100).toFixed(1)}%)`,
  );
  console.log('==================================================\n');
}

run();

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function processAll() {
  const WIDTH = 600;
  const HEIGHT = 800;

  const categoriesDir = path.join(__dirname, '..', 'public', 'categories');
  if (!fs.existsSync(categoriesDir)) {
    fs.mkdirSync(categoriesDir, { recursive: true });
  }

  // Dark moody streetwear vignette overlay
  const vignetteSvg = Buffer.from(`
    <svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.0" />
          <stop offset="65%" stop-color="#050505" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#030303" stop-opacity="0.94" />
        </radialGradient>
        <linearGradient id="bottomFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="45%" stop-color="#000000" stop-opacity="0.0" />
          <stop offset="85%" stop-color="#050505" stop-opacity="0.75" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0.98" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#glow)" />
      <rect width="100%" height="100%" fill="url(#bottomFade)" />
    </svg>
  `);

  // 1. Outerwear (Верхній одяг) - Moncler Alyx Puffer Jacket
  console.log('Building cat-outerwear.jpg...');
  await sharp(path.join(__dirname, '..', 'public', 'products', 'moncler-alyx-2.jpg'))
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.95, contrast: 1.12 })
    .composite([{ input: vignetteSvg, blend: 'over' }])
    .jpeg({ quality: 92 })
    .toFile(path.join(categoriesDir, 'cat-outerwear.jpg'));

  // 2. Knitwear (Світери та кофти) - Saint Laurent Black/White Archival Knit Sweater (clean studio, no toys)
  console.log('Building cat-knitwear.jpg...');
  await sharp(path.join(__dirname, '..', 'public', 'products', 'saint-laurent-sweater-1.jpg'))
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.92, contrast: 1.18 })
    .composite([{ input: vignetteSvg, blend: 'over' }])
    .jpeg({ quality: 92 })
    .toFile(path.join(categoriesDir, 'cat-knitwear.jpg'));

  // 3. T-shirts (Футболки) - Vetements Rammstein Graphic Tee (tight crop on graphic tee, zero toys)
  console.log('Building cat-t-shirts.jpg...');
  await sharp(path.join(__dirname, '..', 'public', 'products', 'vetements-rammstein-1.jpg'))
    .extract({ left: 100, top: 120, width: 390, height: 520 })
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.88, contrast: 1.2 })
    .composite([{ input: vignetteSvg, blend: 'over' }])
    .jpeg({ quality: 92 })
    .toFile(path.join(categoriesDir, 'cat-t-shirts.jpg'));

  // 4. Shorts & Pants (Шорти та штани) - Chrome Hearts Leather Cross Shorts (tight crop on shorts, zero toys)
  console.log('Building cat-shorts.jpg...');
  await sharp(path.join(__dirname, '..', 'public', 'products', 'chrome-hearts-shorts-1.jpg'))
    .extract({ left: 90, top: 170, width: 420, height: 560 })
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.88, contrast: 1.2 })
    .composite([{ input: vignetteSvg, blend: 'over' }])
    .jpeg({ quality: 92 })
    .toFile(path.join(categoriesDir, 'cat-shorts.jpg'));

  // 5. Accessories (Аксесуари та головні убори) - Opium Y2K Beanie with silver hardware
  console.log('Building cat-accessories.jpg...');
  await sharp(path.join(__dirname, '..', 'public', 'products', 'y2k-beanie-1.jpg'))
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.92, contrast: 1.15 })
    .composite([{ input: vignetteSvg, blend: 'over' }])
    .jpeg({ quality: 92 })
    .toFile(path.join(categoriesDir, 'cat-accessories.jpg'));

  console.log('Successfully updated all 5 category images with clean streetwear presentation!');
}

processAll().catch(err => {
  console.error('Error generating categories:', err);
  process.exit(1);
});

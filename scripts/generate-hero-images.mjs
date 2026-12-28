// Gera as versões WebP por largura usadas por src/components/ui/ResponsivePhoto.tsx
import sharp from 'sharp';

const photos = ['images/hero/hero1', 'images/hero/hero2', 'images/hero/hero3', 'about-hotel'];
for (const photo of photos) {
  const input = `public/${photo}.jpg`;
  const { width } = await sharp(input).metadata();
  for (const w of [640, 768, 960, 1440, 1920]) {
    const size = Math.min(w, width);
    const { size: bytes } = await sharp(input).resize({ width: size }).webp({ quality: 70, effort: 6 }).toFile(`public/${photo}-${w}.webp`);
    console.log(photo, w, `${Math.round(bytes / 1024)} KB`);
    if (width <= w) break;
  }
}

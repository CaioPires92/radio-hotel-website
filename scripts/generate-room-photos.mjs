// Gera as versões WebP por largura das fotos grandes dos quartos (src/components/ui/RoomPhoto.tsx).
// Uso: node scripts/generate-room-photos.mjs <pasta com os originais em JPG>
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
if (!dir) throw new Error('Informe a pasta com as fotos originais');

for (const file of (await readdir(dir)).filter((name) => /\.jpe?g$/i.test(name))) {
  const name = path.parse(file).name;
  // Qualidade maior nos tamanhos grandes, vistos em tela cheia
  for (const [width, quality] of [[640, 86], [960, 86], [1440, 90], [2560, 93]]) {
    const { size } = await sharp(path.join(dir, file))
      .rotate()
      .resize({ width })
      .webp({ quality, smartSubsample: true, effort: 5 })
      .toFile(`public/images/rooms/${name}-${width}.webp`);
    console.log(name, width, `${Math.round(size / 1024)} KB`);
  }
}

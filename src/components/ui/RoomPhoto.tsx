/* eslint-disable @next/next/no-img-element */

// O site é exportado estático, então o next/image não gera tamanhos menores.
// Fotos terminadas em "-1440.webp" têm as larguras abaixo (scripts/generate-room-photos.mjs);
// as demais já são leves e são usadas como estão.
const WIDTHS = [640, 960, 1440, 2560];
const SUFFIX = '-1440.webp';

interface RoomPhotoProps {
  src: string;
  alt: string;
  /** Largura em que a foto aparece. Conta a parte cortada quando a altura é fixa. */
  sizes: string;
  className?: string;
  priority?: boolean;
}

export default function RoomPhoto({ src, alt, sizes, className = 'object-cover', priority }: RoomPhotoProps) {
  const base = src.endsWith(SUFFIX) ? src.slice(0, -SUFFIX.length) : null;

  return (
    <img
      srcSet={base ? WIDTHS.map((width) => `${base}-${width}.webp ${width}w`).join(', ') : undefined}
      sizes={base ? sizes : undefined}
      loading={priority ? undefined : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      src={src}
      alt={alt}
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
}

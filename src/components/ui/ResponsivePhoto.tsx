/* eslint-disable @next/next/no-img-element */

// O site é exportado estático, então o next/image não gera tamanhos menores.
// Os arquivos vêm de scripts/generate-hero-images.mjs.
const PHOTOS = {
  '/images/hero/hero1': [640, 768, 960, 1440, 1920],
  '/images/hero/hero2': [640, 768, 960, 1440],
  '/images/hero/hero3': [640, 768, 960, 1440],
  '/about-hotel': [640, 768, 960, 1440],
} as const;

export type PhotoName = keyof typeof PHOTOS;

// A última versão da foto "about" tem a largura original do arquivo (1067px)
const realWidth = (photo: PhotoName, width: number) =>
  photo === '/about-hotel' && width === 1440 ? 1067 : width;

export const photoSrcSet = (photo: PhotoName) =>
  PHOTOS[photo].map((width) => `${photo}-${width}.webp ${realWidth(photo, width)}w`).join(', ');

interface ResponsivePhotoProps {
  photo: PhotoName;
  alt: string;
  sizes?: string;
  /** Foto do topo da página: carrega antes de tudo */
  priority?: boolean;
  lazy?: boolean;
}

export default function ResponsivePhoto({ photo, alt, sizes = '100vw', priority, lazy }: ResponsivePhotoProps) {
  return (
    <img
      src={`${photo}-960.webp`}
      srcSet={photoSrcSet(photo)}
      sizes={sizes}
      alt={alt}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      loading={lazy ? 'lazy' : undefined}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

// Só páginas que existem em src/app
const pages: { path: string; priority: number }[] = [
  { path: '', priority: 1 },
  { path: '/acomodacoes', priority: 0.8 },
  { path: '/lazer', priority: 0.8 },
  { path: '/restaurante', priority: 0.8 },
  { path: '/conventions', priority: 0.8 },
  { path: '/passeios', priority: 0.7 },
  { path: '/contato', priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority,
  }));
}

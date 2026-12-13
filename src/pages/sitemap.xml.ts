import type { APIRoute } from 'astro'
import { familyURL, investigations, models, parts, partURL, modelURL, pairURL } from '../data/catalog'
export const GET: APIRoute = ({ site, url }) => {
  const paths = [
    '/',
    '/library/',
    '/compare/',
    '/about/',
    '/evidence/',
    '/investigations/',
    familyURL,
    ...investigations.map((i) => i.href),
    ...models.map((m) => modelURL(m.code)),
    ...parts.map((p) => partURL(p.id)),
    ...models.flatMap((a, i) =>
      models
        .slice(i + 1)
        .filter((b) => a !== models[0] || b !== models[2])
        .map((b) => pairURL(a.code, b.code)),
    ),
  ]
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths.map((p) => '<url><loc>' + new URL(p, site || url.origin) + '</loc></url>').join('') +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  )
}

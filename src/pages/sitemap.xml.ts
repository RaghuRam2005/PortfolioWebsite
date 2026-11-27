import type { APIRoute } from 'astro';
export const GET: APIRoute = ({site}) => {
 if (!site) return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>', {headers:{'Content-Type':'application/xml'}});
 const routes = ['/', '/work/', '/projects/', '/projects/fed-yolo/', '/projects/sentiment-analysis/', '/about/', '/blog/'];
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(p=>`<url><loc>${new URL(import.meta.env.BASE_URL.replace(/\/$/, '')+p,site).href.replaceAll('&','&amp;')}</loc></url>`).join('')+'</urlset>', {headers:{'Content-Type':'application/xml'}});
};

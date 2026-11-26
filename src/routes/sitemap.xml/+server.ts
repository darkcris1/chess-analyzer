import type { RequestHandler } from './$types';

// Only the static pages; player and game pages are found through links.
const PAGES = ['/', '/credits'];

export const GET: RequestHandler = ({ url }) => {
	const urls = PAGES.map((p) => `\t<url><loc>${url.origin}${p}</loc></url>`).join('\n');
	return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
	});
};

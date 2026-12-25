// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

/** @param {string} family @param {number} weight */
const cut = (family, weight) => ({
	weight,
	style: /** @type {const} */ ('normal'),
	src: /** @type {[string]} */ ([`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`]),
});

// Only needed for the absolute links in the share tags. Vercel gives its builds the production domain.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : undefined);

export default defineConfig({
	site,
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Barlow Condensed',
			cssVariable: '--font-sign',
			fallbacks: ['Arial Narrow', 'sans-serif'],
			options: { variants: [cut('barlow-condensed', 500), cut('barlow-condensed', 600), cut('barlow-condensed', 700)] },
		},
		{
			provider: fontProviders.local(),
			name: 'Barlow',
			cssVariable: '--font-text',
			fallbacks: ['sans-serif'],
			options: { variants: [cut('barlow', 400), cut('barlow', 500), cut('barlow', 600)] },
		},
	],
});

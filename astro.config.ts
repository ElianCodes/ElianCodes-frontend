import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { dropTitle } from "./src/plugins/drop-title";
import { isIndexable } from "./src/plugins/sitemap-skip-noindex";

// Google Analytics loads only with ENABLE_ANALYTICS=true (see BaseHead), so only then does the
// CSP allow its origins.
const analyticsEnabled = process.env.ENABLE_ANALYTICS === "true";
const analytics = {
	script: analyticsEnabled ? ["https://www.googletagmanager.com"] : [],
	connect: analyticsEnabled
		? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com"
		: "",
	img: analyticsEnabled ? " https://*.google-analytics.com https://*.googletagmanager.com" : "",
};

// Fully static: `void deploy --dir dist` uploads the build to Cloudflare as static assets.
// No adapter, so build-time pages (OG images, feeds) render in Node.
export default defineConfig({
	site: "https://www.elian.codes",
	// /blog is served from blog.html, so Cloudflare doesn't redirect /blog → /blog/.
	trailingSlash: "never",
	build: { format: "file" },
	// Pages marked noindex (/mail, tags with a single article) stay out of the sitemap.
	integrations: [sitemap({ filter: (page) => isIndexable(page) })],
	// Content Security Policy as a <meta> tag: Astro hashes every script and style it emits.
	// frame-ancestors can't go in a meta tag; it's in public/_headers instead.
	security: {
		csp: {
			directives: [
				"default-src 'self'",
				// Older posts embed screenshots and photos hosted on Imgur.
				`img-src 'self' data: https://i.imgur.com${analytics.img}`,
				`connect-src 'self'${analytics.connect}`,
				"object-src 'none'",
				"base-uri 'none'",
				"form-action 'self'",
				// No DOM XSS sinks in the site's own code. gtag.js sets script URLs from strings,
				// so Trusted Types stay off when analytics are on.
				...(analyticsEnabled
					? []
					: (["require-trusted-types-for 'script'", "trusted-types 'none'"] as const)),
			],
			scriptDirective: { resources: ["'self'", ...analytics.script] },
			// Components pass values to CSS through style="--custom-property: …" attributes.
			styleDirective: {
				resources: ["'self'", { resource: "'unsafe-inline'", kind: "attribute" }],
			},
		},
	},
	markdown: {
		// `as never`: Sätteri's plugin types live in its own package; the shape is checked at build.
		processor: satteri({ mdastPlugins: [dropTitle as never] }),
		shikiConfig: {
			themes: {
				dark: "github-dark-default",
				light: "github-light",
			},
			defaultColor: "dark",
		},
	},
	// V5 "Signal" type: condensed display, mono labels, grotesk body.
	// Downloaded at build time and self-hosted, no Google Fonts requests at runtime.
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: "Big Shoulders Display",
			cssVariable: "--font-display",
			weights: [900],
			styles: ["normal"],
			fallbacks: ["Impact", "sans-serif"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "Martian Mono",
			cssVariable: "--font-mono",
			weights: [400, 600],
			styles: ["normal"],
			fallbacks: ["ui-monospace", "monospace"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "Archivo",
			cssVariable: "--font-body",
			weights: [400, 500, 600, 700],
			styles: ["normal", "italic"],
			fallbacks: ["system-ui", "sans-serif"],
		},
	],
});

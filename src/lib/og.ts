// Social preview images (1200×630) in the V5 "Signal" style, rendered at build time:
// Void renders an HTML card to PNG through the native Takumi renderer.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { html } from "void/html";
import { renderOgImage } from "void/image";
import { renderWithTakumi } from "./og-takumi";

const WIDTH = 1200;
const HEIGHT = 630;
const PINK = "#FF48B0";
const BLUE = "#0078BF";
const INK = "#111111";

const require = createRequire(import.meta.url);
const fontFile = (pkg: string, file: string) =>
	readFile(join(require.resolve(`${pkg}/package.json`), "..", "files", file));

const [display, body, mono, avatar] = await Promise.all([
	fontFile("@fontsource/big-shoulders-display", "big-shoulders-display-latin-900-normal.woff2"),
	fontFile("@fontsource/archivo", "archivo-latin-500-normal.woff2"),
	fontFile("@fontsource/martian-mono", "martian-mono-latin-400-normal.woff2"),
	readFile(join(process.cwd(), "src", "assets", "elian.jpg")),
]);
const avatarSrc = `data:image/jpeg;base64,${avatar.toString("base64")}`;

/** Emoji and characters outside the bundled latin fonts would render as boxes. */
function clean(value: string) {
	return value
		.replace(/\p{Extended_Pictographic}|️|‍/gu, "")
		.replace(/\s+/g, " ")
		.trim();
}

function truncate(value: string, max: number) {
	return value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;
}

function titleSize(title: string) {
	if (title.length > 70) return 84;
	if (title.length > 45) return 100;
	if (title.length > 25) return 120;
	return 144;
}

export interface OgOptions {
	title: string;
	eyebrow: string;
	footer: string;
}

export async function renderOg({ title, eyebrow, footer }: OgOptions) {
	const text = truncate(clean(title).toUpperCase(), 110);
	const size = titleSize(text);

	// The avatar is embedded in the template; the local fonts are passed as bytes.
	const card = html`
		<style>
			* {
				box-sizing: border-box;
			}
			html,
			body {
				margin: 0;
				width: 100%;
				height: 100%;
				overflow: hidden;
			}
			.card {
				width: ${WIDTH}px;
				height: ${HEIGHT}px;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				background: ${BLUE};
				color: #fff;
				font-family: Body, sans-serif;
			}
			.header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 48px 64px 0;
				gap: 24px;
			}
			.brand {
				display: flex;
				align-items: center;
				gap: 18px;
				flex-shrink: 0;
			}
			.brand img {
				width: 64px;
				height: 64px;
				object-fit: cover;
				background: ${PINK};
			}
			.brand span {
				font-family: Display, sans-serif;
				font-weight: 900;
				font-size: 44px;
				letter-spacing: -0.5px;
			}
			.eyebrow {
				font-family: Mono, monospace;
				font-size: 22px;
				color: ${PINK};
				text-align: right;
				overflow-wrap: anywhere;
			}
			.title {
				margin: 0;
				padding: 0 64px;
				font-family: Display, sans-serif;
				font-weight: 900;
				font-size: ${size}px;
				line-height: 0.86;
				letter-spacing: -1px;
				text-shadow: ${Math.round(size * 0.05)}px 0 0 ${PINK};
				overflow-wrap: anywhere;
			}
			.footer {
				display: flex;
				justify-content: space-between;
				align-items: center;
				gap: 24px;
				height: 88px;
				flex-shrink: 0;
				padding: 0 64px;
				background: ${PINK};
				color: ${INK};
				font-family: Mono, monospace;
				font-size: 24px;
			}
			.footer span:last-child {
				flex-shrink: 0;
			}
		</style>
		<div class="card">
			<header class="header">
				<div class="brand"><img src="${avatarSrc}" alt="" /><span>ELIAN.CODES</span></div>
				<span class="eyebrow">> ${clean(eyebrow).toLowerCase()}</span>
			</header>
			<h1 class="title">${text}</h1>
			<footer class="footer">
				<span>${clean(footer).toUpperCase()}</span><span>WWW.ELIAN.CODES</span>
			</footer>
		</div>
	`;

	const png = await renderOgImage(card, {
		width: WIDTH,
		height: HEIGHT,
		renderer: renderWithTakumi,
		fonts: [
			{ name: "Display", data: display, weight: 900 },
			{ name: "Body", data: body, weight: 500 },
			{ name: "Mono", data: mono, weight: 400 },
		],
	});

	return new Response(png, {
		headers: { "Content-Type": "image/png" },
	});
}

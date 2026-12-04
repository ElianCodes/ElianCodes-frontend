import { render } from "takumi-js";
import type { ImageRenderer } from "void/image";

// Build-time OG cards use local fonts and embedded images; no browser or network is needed.
export const renderWithTakumi: ImageRenderer<never, Uint8Array> = async (
	element,
	{ width, height, fonts },
) =>
	new Uint8Array(
		await render(String(await element), {
			width,
			height,
			fonts,
			emoji: "from-font",
			images: { allowUrl: (url) => url.startsWith("data:") },
		}),
	);

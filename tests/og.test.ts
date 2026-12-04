import { describe, expect, it } from "vitest";
import { renderOg } from "../src/lib/og";

describe("Open Graph rendering", () => {
	it.each([
		"Elian Van Cutsem",
		"I rebuilt my website (again). This time with Astro 7, Vite+ and Void.",
		"A <tag> & some markup",
	])(
		"renders a 1200 × 630 PNG for %s",
		async (title) => {
			const response = await renderOg({
				title,
				eyebrow: "cat ./articles/astro",
				footer: "Astro · Tooling",
			});
			expect(response.headers.get("Content-Type")).toBe("image/png");

			const bytes = new Uint8Array(await response.arrayBuffer());
			expect(Array.from(bytes.slice(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
			const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			expect(header.getUint32(16)).toBe(1200);
			expect(header.getUint32(20)).toBe(630);
		},
		15_000,
	);
});

import type { APIRoute, GetStaticPaths } from "astro";
import { renderOg } from "../../../../../lib/og";

// Keep the demo cards as static as the Kiem exports in public/demos/kiem-scroll.
const cards = {
	index: "Scroll-driven animations in Kiem",
	opening: "Reading progress and a folding header",
	reveal: "Scroll to reveal a print",
	directory: "Scroll through a contact list",
	carousel: "A parallax carousel",
	flow: "Cover Flow in CSS",
	stack: "Stacking cards in CSS",
	strip: "Scroll down to move sideways",
	columns: "Reverse-scrolling columns",
	objects: "Rotate a 3D box with CSS",
	timeline: "A scroll-driven timeline",
};

export const getStaticPaths = (() =>
	Object.entries(cards).map(([study, title]) => ({
		params: { study },
		props: { title },
	}))) satisfies GetStaticPaths;

export const GET: APIRoute<{ title: string }> = ({ props }) =>
	renderOg({
		title: props.title,
		eyebrow: "Kiem / Scroll studies",
		footer: "Native CSS · 0 B JavaScript",
	});

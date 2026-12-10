/**
 * WebMCP: lets an AI agent in the visitor's browser use the site through tools instead of
 * scraping it. Does nothing in browsers without `document.modelContext`.
 * Data comes from /site.json (built at build time), fetched only when a tool runs.
 */

/** Any JSON-serializable value; failures come back as `{ error }` so the agent can read them. */
type ToolResult = unknown;

interface Tool {
	name: string;
	description: string;
	inputSchema: object;
	execute: (input: Record<string, unknown>) => Promise<ToolResult>;
	annotations?: { readOnlyHint?: boolean };
}

interface ModelContext {
	registerTool: (tool: Tool) => unknown;
}

interface SiteIndex {
	contact: { email: string; bookingPage: string };
	stats: { stages: number; countries: number; continents: number; firstYear: number };
	nextStage: { event: string; place: string; date: string; link?: string } | null;
	talks: {
		title: string;
		url: string;
		abstract: string | null;
		bookable: boolean;
		formats: string[];
		timesGiven: number;
		recordings: { event: string; url: string }[];
	}[];
	articles: {
		title: string;
		url: string;
		markdown: string;
		description: string;
		tags: string[];
		published: string;
	}[];
}

let index: Promise<SiteIndex> | undefined;
const getIndex = () =>
	(index ??= fetch("/site.json")
		.then((r) => {
			if (!r.ok) throw new Error(`/site.json answered ${r.status}`);
			return r.json() as Promise<SiteIndex>;
		})
		.catch((error: unknown) => {
			// Don't cache a failure: the next tool call tries again.
			index = undefined;
			throw error;
		}));
/** Tool inputs come from an agent: take strings and numbers, ignore anything else. */
const text = (value: unknown) =>
	typeof value === "string" || typeof value === "number" ? String(value).trim() : "";

/** A thrown error reaches the agent only as a generic failure, so return the message instead. */
const withIndex =
	(run: (input: Record<string, unknown>, index: SiteIndex) => ToolResult) =>
	async (input: Record<string, unknown>) => {
		try {
			return run(input, await getIndex());
		} catch (error) {
			return { error: `Couldn't load the site index: ${String(error)}` };
		}
	};

const tools: Tool[] = [
	{
		name: "search_articles",
		description:
			"Search Elian's articles by keyword (title, description and tags). Returns the best matches with URLs; each has a plain markdown version.",
		inputSchema: {
			type: "object",
			properties: {
				query: { type: "string", description: "Keywords, e.g. 'astro content collections'." },
				limit: {
					type: "integer",
					minimum: 1,
					maximum: 20,
					default: 5,
					description: "How many articles to return.",
				},
			},
			required: ["query"],
		},
		execute: withIndex(({ query, limit }, { articles }) => {
			const words = text(query).toLowerCase().split(/\s+/).filter(Boolean);
			if (words.length === 0) return { error: "Pass at least one keyword in `query`." };
			// The browser doesn't apply schema defaults or limits, so do it here.
			const max = Math.min(Math.max(Math.trunc(Number(limit)) || 5, 1), 20);
			// Rank by how many query words match (title hits count double); newest first on ties.
			const matches = articles
				.map((article) => {
					const title = article.title.toLowerCase();
					const rest = [article.description, ...article.tags].join(" ").toLowerCase();
					const score = words.reduce(
						(sum, w) => sum + (title.includes(w) ? 2 : rest.includes(w) ? 1 : 0),
						0,
					);
					return { article, score };
				})
				.filter(({ score }) => score > 0)
				.sort((a, b) => b.score - a.score)
				.map(({ article }) => article);
			return { total: matches.length, results: matches.slice(0, max) };
		}),
		annotations: { readOnlyHint: true },
	},
	{
		name: "list_talks",
		description:
			"List Elian's conference talks and workshops: abstracts, how often each was given, recordings, and which can be booked.",
		inputSchema: {
			type: "object",
			properties: {
				bookableOnly: {
					type: "boolean",
					default: false,
					description: "Only talks organizers can book now.",
				},
			},
		},
		execute: withIndex(({ bookableOnly }, { talks, stats, nextStage }) => ({
			stats,
			nextStage,
			talks: bookableOnly === true ? talks.filter((t) => t.bookable) : talks,
		})),
		annotations: { readOnlyHint: true },
	},
	{
		name: "draft_speaker_invite",
		description:
			"Draft an email inviting Elian to speak. Returns the text and a mailto link for the user to review and send themselves; nothing is sent.",
		inputSchema: {
			type: "object",
			properties: {
				event: { type: "string", description: "Event name." },
				date: { type: "string", description: "Event date(s)." },
				location: { type: "string", description: "City, or 'online'." },
				talk: { type: "string", description: "Talk title you're interested in, if any." },
				audience: { type: "string", description: "Who attends and how many." },
				organizer: { type: "string", description: "Your name." },
			},
			required: ["event"],
		},
		execute: withIndex((input, { contact }) => {
			const field = (key: string) => text(input[key]) || undefined;
			const event = field("event") ?? "our event";
			const subject = `Speaking invite: ${event}`;
			const lines = [
				"Hi Elian,",
				"",
				`We'd love to have you speak at ${event}${field("date") ? ` (${field("date")})` : ""}${field("location") ? ` in ${field("location")}` : ""}.`,
				field("talk") && `We're especially interested in "${field("talk")}".`,
				field("audience") && `Audience: ${field("audience")}.`,
				"",
				"Let us know if you're available and what you'd need from us.",
				"",
				field("organizer") ?? "",
			].filter((line): line is string => line !== undefined);
			const body = lines.join("\n");
			const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
			return { to: contact.email, subject, body, mailto, speakerKit: contact.bookingPage };
		}),
		annotations: { readOnlyHint: true },
	},
];

const modelContext = (document as Document & { modelContext?: ModelContext }).modelContext;
// Every page is a full document load, so the tools live exactly as long as the page; no
// AbortSignal is needed to unregister them.
if (modelContext) {
	for (const tool of tools) modelContext.registerTool(tool);
}

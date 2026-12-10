import { createHash } from "node:crypto";

/**
 * CSP source for an inline script. Astro hashes the scripts it bundles, but not `is:inline`
 * ones, so pages register these with `Astro.csp?.insertScriptHash()` before rendering.
 * The script must be rendered with exactly this text (`set:html`), or the hash won't match.
 */
export const scriptHash = (code: string) =>
	`sha256-${createHash("sha256").update(code).digest("base64")}` as const;

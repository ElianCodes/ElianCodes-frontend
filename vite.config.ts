// Vite+ toolchain config (`vp check`, `vp lint`, `vp fmt`, `vp test`).
// Astro owns the build's Vite config in astro.config.ts; this file only configures the CLI tools.
import { defineConfig } from "vite-plus";

export default defineConfig({
	test: {
		include: ["tests/**/*.test.ts"],
		setupFiles: ["tests/setup.ts"],
	},
	lint: {
		ignorePatterns: ["dist/**", ".astro/**", ".void/**"],
		options: { typeAware: true, typeCheck: true },
	},
	fmt: {
		useTabs: true,
		// Formats .astro files via prettier-plugin-astro (needs @astrojs/compiler-rs installed).
		astro: true,
		ignorePatterns: [
			"dist/**",
			".astro/**",
			".void/**",
			"src/data/**",
			"public/**",
			"CHANGELOG.md",
			"pnpm-lock.yaml",
			".claude/**",
			".void-wrangler.jsonc",
			"void.lock.json",
		],
	},
});

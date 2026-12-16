// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
	compatibilityDate: "2026-12-01",
	devtools: { enabled: true },
	modules: ["@nuxt/ui", "@pinia/nuxt", "@vueuse/nuxt"],
	routeRules: {
		"/studio/**": { ssr: false },
		"/view/**": { ssr: false },
	},
	css: ["~/assets/css/main.css"],
	hooks: {
		"vite:extendConfig"(config) {
			const cssSourcemap = config.css?.devSourcemap;
			if (cssSourcemap === undefined) return;

			const sourcemap = config.dev?.sourcemap;
			Object.assign(config, {
				dev: {
					...config.dev,
					sourcemap: {
						js:
							typeof sourcemap === "boolean"
								? sourcemap
								: (sourcemap?.js ?? true),
						css: cssSourcemap,
					},
				},
			});
			if (config.css) delete config.css.devSourcemap;
		},
	},
	vite: {
		plugins: [tailwindcss()],
		optimizeDeps: {
			exclude: [
				"@dimforge/rapier3d-compat",
				"@recast-navigation/three",
				"recast-navigation",
				"replicad",
				"replicad-opencascadejs",
				"web-ifc",
			],
		},
		assetsInclude: ["**/*.wasm"],
		build: {
			target: "esnext",
		},
	},
});

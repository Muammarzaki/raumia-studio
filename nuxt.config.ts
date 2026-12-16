// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
	compatibilityDate: "2025-07-15",
	devtools: { enabled: true },
	modules: ["@nuxt/ui", "@pinia/nuxt", "@vueuse/nuxt"],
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
	},
});

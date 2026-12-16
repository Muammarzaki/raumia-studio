type RecastNavigationModule = typeof import("recast-navigation");

let recastPromise: Promise<RecastNavigationModule> | undefined;

export function loadRecastNavigation(): Promise<RecastNavigationModule> {
	if (typeof window === "undefined") {
		return Promise.reject(
			new Error("Recast Navigation can only run in a browser."),
		);
	}

	if (!recastPromise) {
		recastPromise = (async () => {
			const recast = await import("recast-navigation");
			await recast.init();
			return recast;
		})().catch((error: unknown) => {
			recastPromise = undefined;
			throw error;
		});
	}

	return recastPromise;
}

type RapierModule = typeof import("@dimforge/rapier3d-compat");

let rapierPromise: Promise<RapierModule> | undefined;

export function loadRapier(): Promise<RapierModule> {
	if (typeof window === "undefined") {
		return Promise.reject(new Error("Rapier can only run in a browser."));
	}

	if (!rapierPromise) {
		rapierPromise = (async () => {
			const rapier = await import("@dimforge/rapier3d-compat");
			await rapier.init();
			return rapier;
		})().catch((error: unknown) => {
			rapierPromise = undefined;
			throw error;
		});
	}

	return rapierPromise;
}

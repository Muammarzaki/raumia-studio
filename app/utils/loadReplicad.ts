type ReplicadModule = typeof import("replicad");

let replicadPromise: Promise<ReplicadModule> | undefined;

export function loadReplicad(): Promise<ReplicadModule> {
	if (typeof window === "undefined") {
		return Promise.reject(new Error("Replicad can only run in a browser."));
	}

	if (!replicadPromise) {
		replicadPromise = (async () => {
			const [replicad, { default: initOpenCascade }] = await Promise.all([
				import("replicad"),
				import("replicad-opencascadejs"),
			]);
			const openCascade = await initOpenCascade({
				locateFile: (path) =>
					path.endsWith(".wasm") ? "/wasm/replicad_single.wasm" : path,
			});
			replicad.setOC(openCascade);
			return replicad;
		})().catch((error: unknown) => {
			replicadPromise = undefined;
			throw error;
		});
	}

	return replicadPromise;
}

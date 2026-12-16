import type { IfcAPI } from "web-ifc";

let parserPromise: Promise<IfcAPI> | undefined;

export function loadIfcParser(): Promise<IfcAPI> {
	if (typeof window === "undefined") {
		return Promise.reject(
			new Error("The IFC parser can only run in a browser."),
		);
	}

	if (!parserPromise) {
		parserPromise = (async () => {
			const { IfcAPI } = await import("web-ifc");
			const api = new IfcAPI();
			api.SetWasmPath("/wasm/", true);
			await api.Init(undefined, true);
			return api;
		})().catch((error: unknown) => {
			parserPromise = undefined;
			throw error;
		});
	}

	return parserPromise;
}

import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const wasmDirectory = resolve(projectRoot, "public", "wasm");

await mkdir(wasmDirectory, { recursive: true });

for (const [packagePath, fileName] of [
	["web-ifc/web-ifc.wasm", "web-ifc.wasm"],
	["replicad-opencascadejs/wasm", "replicad_single.wasm"],
]) {
	await copyFile(
		require.resolve(packagePath),
		resolve(wasmDirectory, fileName),
	);
}

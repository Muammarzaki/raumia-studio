# Raumia Studio Agent Guidelines

These rules apply to the entire repository and MUST be followed for every change to code, configuration, tests, assets, or documentation. The terms **MUST**, **MUST NOT**, and **ONLY** are normative. Apply the 3D/CAD/simulation sections only when the work touches those features; do not add an engine, abstraction, dependency, worker, compression, or optimization that is not required by the task at hand.

## Change principles

- Treat the latest issue and user instructions as the primary source of requirements. Before editing, inspect the relevant implementation, patterns, configuration, and tests; do not infer behavior from file names or dependencies alone.
- Make the smallest change that fully meets the requirement. Do not perform refactoring, broad formatting, dependency replacement, out-of-scope design changes, or changes to unrelated files.
- Preserve existing user changes, including modified and untracked files. Do not use reset/restore/clean/stash commands or delete files that were not created by the current task.
- Follow the TypeScript, Composition API, indentation, naming, directory structure, and component patterns already used in the relevant area. Do not add comments that merely repeat the code.
- Add a dependency only when the feature cannot reasonably be implemented with the existing stack. Before adding one, verify the rationale, bundle/runtime impact, license where relevant, SSR compatibility, and lockfile changes.
- Do not claim performance, security, or compatibility improvements without appropriate measurements or evidence. State the limits of verification when they cannot be verified.

## Workflow and completion criteria

- Before editing, identify the components that own data and resources, their call paths, failure behavior, and affected mount/unmount or project-switch lifecycles.
- For bugs, create or update a failing reproduction test before the fix when possible; for behavior changes, test the relevant success, failure, and boundary cases. Do not remove, weaken, disable, or bypass tests to make the suite pass.
- After a change, run the narrowest checks that genuinely validate its risks; expand to project-wide checks when the change affects configuration/build, cross-feature flows, or shared APIs. Report the commands actually run and their results.
- Available project commands: `bun run lint`, `bun run typecheck`, `bun run test:browser`, `bun run build`, and `bun run format`. `bun run format` rewrites files; run it only when needed and check that it does not produce out-of-scope changes.
- For changes to Nuxt/Vite configuration, dependencies, WASM, workers, or production output, validate the build and access to related assets. For UI/interaction changes, run the relevant browser tests. For documentation-only changes, whitespace/diff checks are sufficient; do not run a build without reason.
- Before finishing, review the diff and repository status. Ensure that no build output, cache, copied assets, or unrelated changes are included. Do not create a commit unless requested.

## Nuxt, SSR, and browser boundaries

- Preserve SSR on pages that do not require browser APIs. Use client-only routes only for workspaces/viewers that depend on WebGL, the DOM, or WASM; for small browser-dependent components, prefer a local client-only boundary over disabling SSR for the entire application.
- Do not access `window`, `document`, `navigator`, WebGL, or other browser APIs during module evaluation, SSR setup, or server rendering. Put such access in the appropriate client lifecycle and keep imports SSR-safe.
- Dynamically import Three.js/TresJS, CAD parsers, Rapier, Recast, OpenCascade, and other heavy dependencies at the feature boundary. Do not import or initialize an engine/WASM from a global entry point, an always-loaded store, or a server module.
- Initialize WASM only when its feature is used. Handle failures with actionable messages/errors, clear failed promises/caches so retry is possible, and do not swallow initialization errors.
- Do not keep mutable singletons containing user/project data in server module scope. Module-level caches may only be used for immutable resources or safe browser initialization; document their ownership, scope, and failure strategy.
- Preserve the existing SSR/CSR split and route configuration. Do not change `routeRules`, the build target, or hydration behavior without a verified need and appropriate tests/build validation.

## Vue, Pinia, and application data

- Use the Vue 3 Composition API with `<script setup lang="ts">` for new components, and TypeScript for data contracts. Retain an older pattern only when a local change must remain compatible with it.
- Use `shallowRef` or `markRaw` for large engine instances such as `THREE.Scene`, `Mesh`, `BufferGeometry`, Rapier `World`, NavMesh, renderer, and worker. Do not wrap engine object graphs in deep reactivity.
- Pinia MUST store only lightweight, serializable application/project data needed by the UI—for example IDs, configuration, positions, and status. Do not store engine instances, DOM nodes, functions, GPU resources, or WASM objects in persistent/hydratable state.
- Separate project/design state from simulation runtime state when their lifecycles or update frequencies differ. Keep runtime engine objects in their owning composable/controller; do not add a separate store unless feature complexity warrants it.
- Do not access a store at module scope. Access it in setup/a composable/a function with the correct Pinia context so SSR requests do not share state.
- When destructuring store state/getters, use `storeToRefs()` to preserve reactivity; actions may be called through the store. Avoid duplicated state with two sources of truth.
- Validate project data and external input at the boundary. Use an existing schema/validation library where appropriate; do not rely solely on file extensions, MIME types, or browser-provided data as validation.

## Web Workers and heavy workloads

- Move IFC/DXF/STEP parsing or importing, geometry conversion, boolean operations, or NavMesh baking to a Web Worker when measurements or realistic workloads show that the work blocks interaction/rendering. Do not add a worker for small tasks without evidence of benefit.
- Define an explicit, typed worker message contract: request/response types, correlation IDs, results, progress when needed, serializable errors, and cancellation when work can become stale.
- Send only the data required. Use transferables for large buffers when safe; do not attempt to send Three.js, Rapier, DOM, function, or non-serializable WASM instances through messages.
- Handle worker errors and parsing failures in the caller. Ignore stale results after a file/project change, and ensure progress/error handling does not leave the UI stuck in a busy state.
- Every worker MUST have a clear lifecycle owner. Stop the worker, remove listeners, cancel in-flight work, and clean up worker URLs/resources when its owner is disposed or the project changes.

## Rendering, camera, and GPU

- In Design Mode without animation, use on-demand rendering (`render-mode="on-demand"` when supported by the integration in use). Continuous rendering MUST occur ONLY while simulation, animation, or genuinely moving effects are running.
- List all visual invalidation sources and ensure project changes, transform/gizmo, camera, selection, hover, canvas size, materials, and context status request a new frame. When simulation stops, return the renderer to on-demand mode.
- Generally limit DPR to `[1, 2]`. Do not force a high device DPR; adjust the limit only based on measurements on the target device and scenario.
- For static lighting/geometry, do not update the shadow map every frame. Disable auto-update only when the invalidation flow is complete, then mark shadows for refresh when geometry, furniture, lighting, or shadow time/source changes. Do not stop shadow updates for moving objects/lights.
- Use `InstancedMesh` only when geometry/material is genuinely repeated and the technique still supports the feature's selection, transforms, culling, instance updates, and accessibility/interaction needs.
- Attach `webglcontextlost` and `webglcontextrestored` listeners during the canvas lifecycle and remove them during teardown. When the context is lost, prevent the default behavior when appropriate, stop wasted rendering/GPU work, show a clear status, and restore from serializable data when the context becomes available.
- Do not assume old GPU instances remain valid after context loss. Rebuild resources from project state; ensure recovery does not duplicate listeners, geometry, materials, or render loops.

## 3D assets, CAD, and geometry

- Load models and parsers only when needed; do not include large assets, WASM, decoders, or importers in the initial bundle when they can be lazy-loaded.
- Use Draco for geometry and KTX2/Basis for textures only when the asset format, pipeline, decoder, target devices, and production path support them. Do not add a decoder or runtime cost merely to claim a size reduction.
- Ensure decoder/WASM paths work in development and in production builds. Verify network requests, response status, and the served asset format/type; do not rely on paths that work only inside `node_modules` at runtime.
- Limit and validate CAD input before parsing according to the parser's risks/capabilities: supported format, size, structure, errors, and the need to cancel or replace work. Do not let corrupt files or parse failures leave workers, buffers, or UI state stuck.
- Debounce or throttle expensive geometry operations triggered by continuous input such as sliders, but do not delay an explicit user action without feedback. Cancel/ignore previous results if parameters change before the work completes.
- Do not destructively mutate shared geometry/materials/textures. Clone only resources that must be mutated and document who owns the clone.

## Physics and NPC navigation

- Limit simulation `delta` to at most `0.05` seconds so tab suspension does not cause large jumps. For fixed-step requirements, use a bounded accumulator and avoid unbounded backlog catch-up; reset/adjust time when simulation pauses/resumes.
- Use the simplest collider that meets collision requirements: simple cuboids or compounds for furniture; convex hull/decomposition only when the shape requires it. Avoid `Trimesh` colliders built from high-polygon visual meshes, especially on dynamic bodies.
- Use fixed rigid bodies for static geometry and sleeping for idle dynamic bodies where appropriate. Do not move or recompute static transforms every tick without a source change.
- Remove Rapier bodies and colliders through the correct world API before disposing of the world. Do not use handles/bodies after removal; ensure removed entities no longer receive updates.
- Stagger NPC pathfinding or limit its per-tick/frame work budget. Prioritize urgent requests, avoid recalculating unchanged paths, and handle missing/failed paths without stopping simulation.
- When the NavMesh or source geometry changes, invalidate only affected paths/results. Ensure late asynchronous results cannot overwrite the latest path.

## Lifecycle, caching, and memory use

- Every non-serializable resource MUST have a clear owner and cleanup point: renderer, scene, geometry, material, texture, body/collider, worker, listener, timer, observer, and object URL.
- Register cleanup in the same lifecycle that creates the resource. On unmount, project change, import cancellation, or runtime disposal, remove listeners/timers, stop loops and workers, remove bodies/colliders, and dispose only resources actually owned.
- For shared assets, the cache MUST track identity/key, ownership/reference count, load-failure behavior, and disposal. Increment/decrement reference counts symmetrically; dispose exactly once when the last reference is released, not when one entity stops using the asset.
- Distinguish cache-owned resources from consumer-owned resources. Do not prematurely dispose shared materials/textures/geometry; do not let cache references grow without bound or retain old projects.
- On project changes, test that the previous project's scene, selection, simulation, imports, and resources are no longer active. Do not rely on old engine instances to restore a project/context.
- Do not claim “memory leak fixed” without observing the create/use/dispose lifecycle or providing evidence that listeners, workers, and resources are released.

## Build, dependencies, and deployment

- Preserve the `bun.lock` lockfile. If dependencies change, update the lockfile with the project's package manager; do not edit locked versions manually.
- Split Three.js, TresJS, or importer vendors with `manualChunks` ONLY after inspecting the dependency structure and build output. Compare chunk sizes, dependency duplication, cacheability, and initial-loading impact before retaining the split.
- Brotli/Gzip is host/CDN/server configuration, not a bundler assumption. Configure and verify it in the relevant deployment; measure its benefit for GLB because geometry/texture compression inside the file may make additional transfer compression less effective.
- Ensure WASM files and decoders are served from the correct production paths with appropriate MIME/content encoding. If files are copied during `postinstall`, do not commit generated/ignored copies without an explicit need, and do not delete assets not created by the current task.
- Do not raise the compatibility date, runtime version, browser target, or SSR configuration to solve an unrelated problem. Explain the reason and verify the impact if such a change is necessary.

## Git commits

- When a commit is explicitly requested, its message MUST follow Conventional Commits format: `<type>[optional scope]: <description>`. Use a type that accurately describes the change, such as `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, or `revert`.
- Mark breaking changes with `!` after the type/scope and explain them with a `BREAKING CHANGE:` footer when needed.
- NEVER append a `Co-authored-by` trailer to a commit.
- Do not create commits unless the user explicitly requests one.

## Performance and regression validation

- Performance optimizations MUST have a representative test scenario and a relevant before/after comparison. Record the same conditions—device/browser, project size, object/NPC count, rendering quality, and measured metrics—and do not present different workloads as equivalent.
- For on-demand rendering, test every invalidation source and ensure animation/simulation continues; for DPR, compare quality and frame time; for colliders, test real collisions; for workers, test UI responsiveness and termination; for caching, test shared use and release of the final reference.
- For lifecycle changes, test unmount, project changes, load failure, cancellation, and context recovery when relevant. Check for late updates, duplicate listeners, orphaned workers, and duplicate disposal.
- For new features with nontrivial logic, tests MUST cover the success path and important negative/boundary cases. For documentation changes or static labels, automated tests may be omitted; explain why.
- Do not claim that a build/test passed unless the command actually ran and exited successfully. Report failed tests and do not hide failures with skip flags, fake mocks, or weakened assertions.

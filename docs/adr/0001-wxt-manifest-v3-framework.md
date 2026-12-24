# Use WXT as the Manifest V3 Extension Framework

Status: accepted

We chose WXT over plain Vite + `@crxjs/vite-plugin` because it provides built-in MV3 manifest generation, Side Panel entrypoints, unlisted script compilation for dynamic `MAIN`/`ISOLATED` injection, and deterministic `.zip` packaging out of the box.

## Considered Options

- **WXT + React + TypeScript**: Minimal MV3 boilerplate, native unlisted scripts, built-in `wxt zip`.
- **Plain Vite + CRXJS**: Lower-level control, but requires manual handling of dynamic `MAIN` world injection and manifest synchronization.

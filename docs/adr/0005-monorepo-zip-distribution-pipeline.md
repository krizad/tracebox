# Distribute the Extension Zip from a Unified pnpm Monorepo

Status: accepted

We co-locate `apps/extension` (WXT) and `apps/web` (Vite + React static site) in a single `pnpm` workspace. Running the root build packages `apps/extension` into a `.zip`, copies it into `apps/web/public/downloads/`, and writes `manifest-meta.json` so the landing and download website always serves the exact built extension artifact and version metadata.

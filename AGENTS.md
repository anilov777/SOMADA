<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project publishing workflow

The user requests that every completed project update be committed and pushed to `main` in the private `anilov777/SOMADA` repository. Run checks appropriate to the change, commit the intended project changes, and push to `origin/main` as part of completing the work. Routine publication to this branch is already authorized.

Keep private environment values, local archives, runtime tools, and generated artifacts out of commits. Preserve unrelated work and verify remote changes before pushing.

The Render Blueprint tracks `main` with `autoDeployTrigger: commit`. Once the Render service is connected, pushes trigger a rebuild and deployment at the same website URL. Local file saves become publishable only after committing and pushing them.

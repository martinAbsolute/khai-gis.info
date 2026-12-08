# khai-gis.info

Next.js (App Router, TypeScript) + [Convex](https://convex.dev).

## Getting started

```bash
pnpm install
vercel link              # links the `khai-gis` Vercel project
vercel env pull .env.local   # Development CONVEX_DEPLOY_KEY
pnpm dev                 # convex dev + next dev
```

Deploys: Vercel runs `convex deploy --cmd 'pnpm run build'` (see `vercel.json`),
using the per-environment `CONVEX_DEPLOY_KEY`.

Open http://localhost:3000.

## Agent guidance

- `AGENTS.md` – Next.js agent rules (read the bundled docs in `node_modules/next/dist/docs/`) and the Convex section.
- `CLAUDE.md` – imports `AGENTS.md` for Claude Code.
- `convex/_generated/ai/guidelines.md` – Convex API guidelines; agent skills live in `.agents/skills` and `.claude/skills`.
- Refresh Convex AI files with `pnpm exec convex ai-files update`.

# khai-gis.info

Next.js (App Router, TypeScript) + [Convex](https://convex.dev).

## Getting started

```bash
npm install
npx convex dev   # first run: log in, create/link a Convex project, writes .env.local
npm run dev      # in a second terminal
```

Open http://localhost:3000.

## Agent guidance

- `AGENTS.md` – Next.js agent rules (read the bundled docs in `node_modules/next/dist/docs/`) and the Convex section.
- `CLAUDE.md` – imports `AGENTS.md` for Claude Code.
- `convex/_generated/ai/guidelines.md` – Convex API guidelines; agent skills live in `.agents/skills` and `.claude/skills`.
- Refresh Convex AI files with `npx convex ai-files update`.

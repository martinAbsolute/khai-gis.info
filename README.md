# khai-gis.info

Next.js (App Router, TypeScript) + [Convex](https://convex.dev).

## Getting started

```bash
pnpm install
vercel link              # links the `khai-gis` Vercel project
vercel env pull .env.local   # Development CONVEX_DEPLOY_KEY
pnpm dev                 # convex dev + next dev
```

Deploys: Vercel pushes the Convex functions first (`convex deploy`), then runs
`convex deploy --cmd 'pnpm run build'` (see `vercel.json`), using the
per-environment `CONVEX_DEPLOY_KEY`. Functions go first because the build
prerenders pages from Convex queries.

Open http://localhost:3000.

## Editors' area (/admin)

News, galleries, museum and staff are edited at `/admin` and stored in Convex;
photos and files go to Vercel Blob. Every signed-in user is an editor, admins
also manage editors. Admins are created only from the CLI:

```bash
npx convex run users:createAdmin '{"username":"…","password":"…"}'          # dev
npx convex run --prod users:createAdmin '{"username":"…","password":"…"}'   # production
```

Environment (see `.env.example`): `BLOB_READ_WRITE_TOKEN` and `REVALIDATE_SECRET`
on Vercel; `SITE_URL` and the same `REVALIDATE_SECRET` on the Convex deployment,
so publishing refreshes the cached public pages through `/api/revalidate`.

## Importing the old site

`scripts/import-django.mts` reads the old Django MySQL dump and `public_html`,
uploads media to Blob (cached in `.import/uploads.json`) and writes
`.import/rows.jsonl`. English album titles and corrected dates live in
`scripts/import-django.overrides.json`. Then:

```bash
node scripts/import-django.mts <dump.sql> <public_html>
npx convex import --table importRows --replace -y .import/rows.jsonl   # add --prod for production
npx convex run importer:start                                          # upserts by old id; safe to re-run
npx convex run importer:clear
```

## Agent guidance

- `AGENTS.md` – Next.js agent rules (read the bundled docs in `node_modules/next/dist/docs/`) and the Convex section.
- `CLAUDE.md` – imports `AGENTS.md` for Claude Code.
- `convex/_generated/ai/guidelines.md` – Convex API guidelines; agent skills live in `.agents/skills` and `.claude/skills`.
- Refresh Convex AI files with `pnpm exec convex ai-files update`.

## License

The source code is licensed under the [GNU AGPL-3.0-only](LICENSE). The site's
content (texts, images, documents, logos, and all data in Convex and Blob) is
© Department 407, KhAI, and its authors, **all rights reserved**, and is not
covered by that license. See [`COPYRIGHT.md`](COPYRIGHT.md).

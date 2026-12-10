# khai-gis.info

Website of the Department of Geoinformation Technologies and Space Monitoring of
the Earth (Department 407), National Aerospace University “Kharkiv Aviation
Institute”: https://khai-gis.info.

Next.js (App Router, TypeScript) and [Convex](https://convex.dev), on Vercel.
To run it locally and send changes, see [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Deployment

Vercel pushes the Convex functions first (`convex deploy`), then runs
`convex deploy --cmd 'pnpm run build'` (see `vercel.json`), using the
`CONVEX_DEPLOY_KEY` for each environment. Functions go first because the build
prerenders pages from Convex queries.

- **Production** (`main`): the production Convex deployment.
- **Preview** (any other branch): a Convex preview deployment named
  `preview/<branch>`. It starts empty, nothing is seeded, and Convex removes it
  when it goes idle. Previews share the production Blob store.

## Editors' area (/admin)

News, galleries, museum and staff are edited at `/admin` and stored in Convex.
Photos and files go to Vercel Blob. Every signed-in user is an editor, and
admins can also manage editors. Admins are managed only by hand, with the
internal mutations in `convex/cli.ts` (`createAdmin`, `deleteAdmin`, `setRole`,
`setPassword`), which nothing in the app calls:

```bash
npx convex run cli:createAdmin '{"username":"…","password":"…"}'                                 # development
npx convex run --prod cli:createAdmin '{"username":"…","password":"…"}'                          # production
npx convex run --deployment preview/<branch> cli:createAdmin '{"username":"…","password":"…"}'   # a preview
```

Environment variables are listed in `.env.example`. `REVALIDATE_SECRET` is set
on Vercel. `SITE_URL` and the same `REVALIDATE_SECRET` are set on the Convex
deployment, so publishing refreshes the cached public pages through
`/api/revalidate`.

## Agent guidance

- `AGENTS.md`: project conventions, Next.js and Convex rules (`CLAUDE.md` imports it).
- `convex/_generated/ai/guidelines.md`: Convex API guidelines. Agent skills live in
  `.agents/skills` and `.claude/skills`; refresh them with `pnpm exec convex ai-files update`.

## License

The source code is licensed under the [GNU AGPL-3.0-only](LICENSE). The site's
content (texts, images, documents, logos, and all data in Convex and Blob) is
© Department 407, KhAI, and its authors, **all rights reserved**, and is not
covered by that license. See [`COPYRIGHT.md`](COPYRIGHT.md).

# Contributing

The site is a Next.js app with a [Convex](https://convex.dev) backend, hosted on
Vercel. This page covers what you need to run it locally and get a change live.

## 1. Set up once

You need [Node.js](https://nodejs.org) 24+, [pnpm](https://pnpm.io) 10
(`corepack enable` sets it up from `package.json`), and an account on the
project's Vercel team (ask the maintainer).

```bash
git clone https://github.com/martinAbsolute/khai-gis.info.git
cd khai-gis.info
pnpm install

pnpm add -g vercel        # or: npm i -g vercel
vercel login
vercel link               # pick the martinAbsolute team, project khai-gis.info
vercel env pull .env.local
```

`vercel env pull` writes the Development variables to `.env.local` (git
ignores it), including the deploy key for the shared development Convex
backend. Pulling env variables needs a Vercel team role that can read them. If
the command is refused, ask the maintainer.

## 2. Run the site

```bash
pnpm dev
```

Open http://localhost:3000 (Ukrainian) or http://localhost:3000/en. `pnpm dev`
starts `convex dev` and `next dev` together. The development backend holds a
copy of the real content, so the site looks like production.

`convex dev` pushes your `convex/` code to that **shared** development backend
as you save. If you only touch the frontend, `pnpm dev:frontend` runs Next.js
alone against the same backend.

## 3. Make a change

- Read [`AGENTS.md`](AGENTS.md) first. It covers the project conventions:
  vendored `components/ui`, both languages in `messages/` and `lib/content/`,
  `Link` from `@/i18n/navigation`, and the design language.
- Before pushing, run `pnpm check` (Prettier, TypeScript, ESLint). `pnpm format`
  fixes formatting.

## 4. Open a pull request

```bash
git switch -c my-change
git commit -am "Describe the change"
git push -u origin my-change
```

Then open a pull request on GitHub. For every pushed branch, Vercel builds a
**preview** and posts its link on the pull request. Each preview runs against
its own Convex backend for that branch, so nothing you push can touch
production data. That backend starts **empty**: pages show their empty states
(for example, no news yet), and there are no editor accounts for `/admin`.
Previews are visible only to members of the Vercel team.

Merging into `main` deploys to production at https://khai-gis.info.

## Licensing of contributions

Code you contribute is licensed under the [AGPL-3.0-only](LICENSE). Site content
(texts, images, documents) is not open: see [`COPYRIGHT.md`](COPYRIGHT.md).

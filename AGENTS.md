<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

## Project conventions

### Vendored UI components — change as little as possible

`components/ui/**` is the full shadcn/ui set (style `base-nova`, built on
[Base UI](https://base-ui.com), installed with `shadcn add --all`), together
with `hooks/use-mobile.ts`, `hooks/use-highlighted-code.ts` and
`lib/highlighter.tsx`. Treat these files as **vendored**:

- Don't restyle or refactor them. Style at the call site with `className`, or
  wrap them in a component under `components/site/` or a feature folder.
- Change the look globally through the theme tokens in `app/globals.css`,
  not by editing component files.
- If a change is unavoidable (a real bug, an accessibility fix), keep it small
  and add a `// local change:` comment so it survives an update with
  `pnpm dlx shadcn@latest add <name> --overwrite` (diff before overwriting).
- They are excluded from ESLint on purpose (see `eslint.config.mjs`).

### Content and i18n

- Ukrainian is the default locale at unprefixed URLs; English lives under `/en`
  (next-intl, `localePrefix: "as-needed"`, see `i18n/routing.ts` and `proxy.ts`).
- UI strings live in `messages/{uk,en}.json`. Page content lives in
  `lib/content/*.ts` as `{ uk, en }` pairs. Add both languages together.
- Link with `Link` from `@/i18n/navigation`, not `next/link`, so the locale
  prefix is handled for you.
- `/admin` is the editors' area: its own root layout, not localized, never
  indexed. News, gallery and museum data will come from Convex.

### Design language

The look follows the old khai-gis.info (Bootstrap theme, Proxima Nova):
uppercase Montserrat Black section titles in `text-brand-blue` under a short
green `.title-bar` (use `SectionHeading` / `PageHeader`), grey body copy,
green (`brand` / `primary`) accents, crimson inline links (`.prose-copy a`),
square corners, and a dark `ink` footer. Keep new pages in that language
rather than adding rounded cards or new accent colours.

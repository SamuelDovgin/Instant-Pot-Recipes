# Pot Notes

A one-page Instant Pot diary with searchable recipe cards, immutable recipe versions, a paste-assisted editor, and printable cooking instructions. The hosted Site uses ChatGPT sign-in and stores each account’s diary in D1. The home screen manifest and icon support opening the site as an iPhone web app.

## Development

Install with `npm ci` and build with `npm run build`. Apply the checked-in recipe schema to a local D1 database, then start the development server.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_spicy_the_fury.sql
npm run dev
```

The starter recipe content lives in `lib/recipes.ts`. The library adds the signed-in account’s saved versions to these cards. The built-in cards are version 1, and each revision uses a new version number. The form saves pasted text and fills fields it recognizes from labeled recipe sections.

The hosting manifest binds D1 as `DB`. Generate new migrations with `npm run db:generate` when the schema changes.

## GitHub Pages

Push to `main` to build and deploy with GitHub Actions. Run `npm run build:pages`
to generate the static site in `dist/pages`. This build uses the shared recipe
editor and stores recipes and versions in the current browser.

# personalportf

Personal portfolio — Astro 5, Tailwind 4, TypeScript (strict). Deploys to GitHub Pages.

## Commands

All commands are run from the project root:

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Install dependencies                         |
| `npm run dev`     | Start the dev server at `localhost:4321`     |
| `npm run build`   | Build the production site to `./dist/`       |
| `npm run preview` | Preview the production build locally         |

## Deployment

Pushes to `main` are built and deployed to GitHub Pages by
`.github/workflows/deploy.yml` (uses `withastro/action`).

Before the first deploy, set `site` and `base` in `astro.config.mjs`:

```js
site: 'https://<username>.github.io',
base: '/<repo>',
```

The site will be served at `https://<username>.github.io/<repo>/`.

> `public/.nojekyll` is intentional — it stops GitHub Pages from stripping
> the `_astro/` build folder. Do not delete it.

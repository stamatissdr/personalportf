# Portfolio

My personal site: **[stamatissdr.github.io/personalportf](https://stamatissdr.github.io/personalportf/)**

Built with Astro 5, Tailwind CSS 4 and strict TypeScript. Projects, experience, education, skills and certifications live in typed content collections under `src/content/`, so updating the site means editing Markdown or YAML, not markup. Pages use view transitions, and every page has SEO and Open Graph tags plus a sitemap.

## Run locally

```bash
npm install
npm run dev      # http://localhost:4321/personalportf/
npm run build    # static output in dist/
```

## Deployment

Every push to `main` is built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

`public/.nojekyll` is intentional: it stops GitHub Pages from ignoring the `_astro/` build folder.

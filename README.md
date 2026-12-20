# Portfolio

My personal site: **[stamatissdr.github.io/personalportf](https://stamatissdr.github.io/personalportf/)**

A Windows 95 desktop on a white screen. Three icons are scattered at random on each visit:

- **readme.txt** opens a Notepad window with my GitHub profile README ([stamatissdr/stamatissdr](https://github.com/stamatissdr/stamatissdr)).
- **cv** opens a WordPad window with my CV (`src/components/Cv.astro`).
- **projects** opens `/projects/`, a folder with every public repository on my GitHub. Each file opens its README in a popup, with a link to the repo.

The orange bar links to LinkedIn, GitHub and email.

Built with Astro 5 and plain CSS. Repositories and READMEs are read from the GitHub API at build time (`src/lib/github.ts`), so the site follows GitHub without manual edits. If the API can't be reached, the build uses `src/data/github-snapshot.json`.

## Run locally

```bash
npm install
npm run dev      # http://localhost:4321/personalportf/
npm run build    # static output in dist/
```

## Deployment

Every push to `main` is built and deployed to GitHub Pages by `.github/workflows/deploy.yml`. It also rebuilds once a day, so new repos and README edits appear without a push.

`public/.nojekyll` is intentional: it stops GitHub Pages from ignoring the `_astro/` build folder.

## Credits

Pixelated MS Sans Serif font from [98.css](https://github.com/jdan/98.css) (MIT). Icons are Windows 95 icons.

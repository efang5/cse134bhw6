# Ethan Fang — Portfolio (CSE 134B Homework 6)

My portfolio, built with [Astro](https://astro.build/) as a static site. One build produces every page.

| | |
| --- | --- |
| Repository | https://github.com/efang5/cse134bhw6 |
| Deployed site | _TODO: add after deploying_ |

## Build and preview

Tested with **Node.js 22.23.5** (Astro 7 needs 22.23.4 or newer) and npm 10.9.

```sh
npm ci            # install the exact versions in package-lock.json
npm run build     # generate the site into dist/
npm run preview   # serve dist/ at http://localhost:4321/
```

The generated output folder is **`dist/`**. To host the site somewhere else, upload the contents of `dist/`, or set the host's build command to `npm run build` and its publish folder to `dist`. `npm run dev` rebuilds as you edit.

## How the site is organized

| Path | What it is |
| --- | --- |
| `src/layouts/BaseLayout.astro` | Shared page shell: `<head>`, header, `<main>`, footer |
| `src/components/SiteHeader.astro` | Shared header and main navigation |
| `src/components/Footer.astro` | Shared footer |
| `src/pages/*.astro` | Each page's own main content (Home, Mentorship, About, Resume, Contact, Experiments, contact forms) |
| `src/content/projects/*.md` | The Projects collection: one Markdown file per project |
| `src/content.config.mjs` | Required front-matter fields for project entries (build fails if one is missing or malformed) |
| `src/utils/kinds.js` | Project groups shown on the index (internship, course, personal) |
| `src/pages/projects/index.astro` | Generated Projects index, grouped by `kind` |
| `src/pages/projects/[slug].astro` | Shared template for every project detail page |
| `public/repo-activity.js` | `<repo-activity>` Web Component: live recent commits from the GitHub API (Part 3) |
| `public/repo-activity-page.js` | "Changes to show" menu that sets the component's `count` attribute and saves it in `localStorage` |
| `src/pages/experiments.astro` | Experiments page: the HW5 `<fact-panel>` demo |
| `public/` | Files copied as-is: styles, scripts, images, resume PDF |

## Rebuild checks

**Part 1 — shared layout.** Edit `src/components/Footer.astro` (or a link in `SiteHeader.astro`), run `npm run build`, and the change appears on every page, for example `/`, `/projects/`, `/mentorship/` and `/about/`.

**Part 2 — collection.** The source is `src/content/projects/`. I started with the two internship entries, then added `portfolio-site.md` and rebuilt without touching any template: it appeared on `/projects/` under a new "Course projects" heading and got its own page at `/projects/portfolio-site/`.

To add another: copy an existing file in `src/content/projects/`, fill in the front matter (`title`, `kind`, `summary`, `organization`, `start`, `end`, `tags`; `dateNote` is optional), write the body in Markdown, and run `npm run build`. The index and detail pages use only ordinary links, so they work with JavaScript disabled.

_TODO: link the deployed pages for both checks._

## Portfolio Walkthrough

_TODO: Part 4 answers._

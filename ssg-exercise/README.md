# Homework 5, Part 4: Astro shared footer

Two pages from my portfolio, **Home** (`src/pages/index.astro`) and **About** (`src/pages/about.astro`), built with [Astro](https://astro.build/).

## Where the shared section lives

- `src/components/Footer.astro` - the shared footer, written once.
- `src/layouts/BaseLayout.astro` - the page shell (head, header, navigation) that imports `Footer` and places it after each page's `<main>`.
- Both pages wrap their own content in `<BaseLayout>`, so both get the same footer.

Edit `Footer.astro`, run the build again, and refresh: the change shows up on both pages.

Styles, the theme script, the favicon and the headshot images are copied from the main portfolio into `public/`.

## Commands

Run these from this folder (`ssg-exercise/`). Astro 7 needs Node.js 22.23.4 or newer.

```sh
npm install        # install dependencies
npm run build      # generate the static pages into dist/
npm run preview    # serve dist/ locally
```

Then open both pages:

- Home: http://localhost:4321/
- About: http://localhost:4321/about/

`npm run dev` also works while editing; it rebuilds as files change.

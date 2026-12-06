// @ts-check
import { defineConfig } from "astro/config";

// Default static output: `npm run build` writes plain HTML files to dist/,
// one folder per page (for example dist/work/index.html for /work/).
export default defineConfig({
  markdown: {
    // Keep apostrophes and quotes exactly as written in the Markdown files.
    smartypants: false
  }
});

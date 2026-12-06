// Content collections. Each Markdown file in src/content/projects/ is one project.
// Its front matter feeds the Projects index (/projects/) and its detail page
// (/projects/<file-name>/); the Markdown body is the detail page's write-up.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// "YYYY-MM", e.g. "2025-06".
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use YYYY-MM, for example 2025-06");

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string().min(1),
    // Which group the project is listed under on /projects/.
    kind: z.enum(["internship", "course", "personal"]),
    // One or two sentences for the Projects index.
    summary: z.string().min(1),
    organization: z.string().min(1),
    start: month,
    end: month,
    // Extra words after the date range on the detail page (optional).
    dateNote: z.string().optional(),
    // Short skill list shown on the Projects index.
    tags: z.array(z.string()).min(1),
    // Public GitHub repository as "owner/name" (optional). When set, the
    // detail page shows the live <repo-activity> list of recent commits.
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, "Use owner/name, for example efang5/cse134bhw6").optional()
  })
});

export const collections = { projects };

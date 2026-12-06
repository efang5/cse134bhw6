---
title: This Portfolio Site
kind: course
summary: Turned a quarter of separate HTML, CSS and JavaScript exercises into one consistent site built with Astro, with shared layouts and a project collection generated from Markdown.
organization: UC San Diego, CSE 134B
start: "2026-09"
end: "2026-12"
tags:
  - Astro
  - HTML
  - CSS
  - JavaScript
repo: efang5/cse134bhw6
---

I built this site over the quarter in CSE 134B, one layer at a time: semantic HTML first, then CSS, then JavaScript and a Web Component. For the final version I moved all of it into a static site generator so it is consistent and easy to keep updating.

<role-callout>
<h2>My Role</h2>
<p>I designed and built the whole site myself: the page structure and content, the styles and light/dark theme, the scripts, and the Astro build that puts it all together.</p>
</role-callout>

## Problem

By the end of the quarter, every page was its own hand-written HTML file. Each one carried its own copy of the navigation and footer, so adding one link meant editing every page, and it was easy for pages to drift out of sync. Adding a new project meant copying an old page and updating the list of projects by hand.

## Approach

1. **Move to a static site generator.** I moved the site into Astro, which builds plain HTML pages ahead of time. Visitors still get static pages that work without JavaScript.
2. **Share one layout.** The header, navigation and footer live in one layout and two components, and every page uses them, so a change happens in one place.
3. **Generate the projects from Markdown.** Each project, including this one, is a Markdown file with front matter. One template turns those files into this page and the Projects list, and the build stops with a clear error if a required field is missing.
4. **Keep the enhancements optional.** The theme switch, the contact form feedback and the recent-changes list at the bottom of this page are added with JavaScript on top of pages that already work without it.

## Result

Adding a project is now one new Markdown file and a rebuild: it shows up on the Projects page and gets its own page automatically. The pages share one look and one set of navigation, and the build runs the same way on any machine from the instructions in the repository's README.

## What I learned

Building the pages by hand first made the generator easier to understand. I already knew what the repeated pieces were, so turning them into a layout was mostly deciding where each one belonged.

## Tech used

- Astro (layouts, components, content collections)
- HTML, CSS (custom properties, responsive layout, light and dark themes)
- JavaScript (Web Components, `fetch()`, `localStorage`)
- Source code: [github.com/efang5/cse134bhw6](https://github.com/efang5/cse134bhw6)

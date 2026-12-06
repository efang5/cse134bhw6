# Ethan Fang — Portfolio (CSE 134B Homework 6)

My portfolio, built with [Astro](https://astro.build/) as a static site. One build produces every page.

| | |
| --- | --- |
| Repository | https://github.com/efang5/cse134bhw6 |
| Deployed site | https://thriving-malasada-11cc58.netlify.app/ |
| Collection index | https://thriving-malasada-11cc58.netlify.app/projects/ |
| Web Component page | https://thriving-malasada-11cc58.netlify.app/projects/portfolio-site/ |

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

Deployed pages to check:

- **Shared layout edit:** [Home](https://thriving-malasada-11cc58.netlify.app/), [Projects](https://thriving-malasada-11cc58.netlify.app/projects/), [Mentorship](https://thriving-malasada-11cc58.netlify.app/mentorship/), [About](https://thriving-malasada-11cc58.netlify.app/about/). Every page uses the same header and footer.
- **Collection:** the index [https://thriving-malasada-11cc58.netlify.app/projects/](https://thriving-malasada-11cc58.netlify.app/projects/) and the added entry's page [https://thriving-malasada-11cc58.netlify.app/projects/portfolio-site/](https://thriving-malasada-11cc58.netlify.app/projects/portfolio-site/).

## Portfolio Walkthrough

### 1. Visitor task and design decisions

**Who the site is for.** Recruiters and hiring managers looking at me for new-grad software engineering roles in 2027 (the Contact page says this). They want to know what I've built, whether I did the work myself, and how to reach me.

**One task.** *Check that I really built and keep working on a project I describe.* A project write-up is only a claim. The visitor wants to see the actual work behind it.

**Route from the homepage.** On [https://thriving-malasada-11cc58.netlify.app/](https://thriving-malasada-11cc58.netlify.app/), the visitor picks **Projects** in the main navigation. On `/projects/` they go to **Course projects** and follow **Read about the This Portfolio Site project** to `/projects/portfolio-site/`. Below the write-up, the **Recent changes to the code** section shows the latest commits. The visitor can:

- change **Changes to show** (3, 5 or 10)
- open any commit to see that exact change on GitHub
- press **Check for new changes**
- follow **Full history on GitHub**

**Why the component is there.** It sits on the page where I make claims about the project, right after "Tech used" and the source code link, so the evidence is next to the claim. Placing it on the homepage would show commits without context. The template only adds it when a project's front matter has a `repo` field. My Packet Micro projects are in private company repositories, so they don't get one. A widget there with nothing to show would be clutter.

**How it helps.** In one click the visitor can see when the project last changed ("Last updated … (N days ago)"), what the recent changes were, and the diff for any one of them. That shows how I work (small commits, descriptive messages) in a way the write-up can't.

**Which files do what.**

| Role | Files |
| --- | --- |
| Shared layout | [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro), [`src/components/SiteHeader.astro`](src/components/SiteHeader.astro), [`src/components/Footer.astro`](src/components/Footer.astro) |
| Page content | [`src/pages/*.astro`](src/pages) for single pages; [`src/content/projects/*.md`](src/content/projects) for each project, rendered by [`src/pages/projects/index.astro`](src/pages/projects/index.astro) and [`src/pages/projects/[slug].astro`](src/pages/projects/%5Bslug%5D.astro) |
| Component | [`public/repo-activity.js`](public/repo-activity.js) (the `<repo-activity>` element), [`public/repo-activity-page.js`](public/repo-activity-page.js) (the menu outside it), the `repo-activity` block at the end of [`public/styles.css`](public/styles.css) (theme variables) |

**Build time and browser.**

- **At build time** (`npm run build`), Astro reads every Markdown file through the schema in [`src/content.config.mjs`](src/content.config.mjs). `getStaticPaths()` in `[slug].astro` then writes one HTML file per project, such as `dist/projects/portfolio-site/index.html`. That file already contains the heading, the explanation, the hidden menu and the `<repo-activity repo="efang5/cse134bhw6">` element with a fallback link inside it. No commit data is in the HTML.
- **In the browser,** `repo-activity.js` defines the element. Its `connectedCallback()` builds a shadow DOM and calls `loadCommits()`, which sends a **network request** to `api.github.com`. `repo-activity-page.js` reads the saved count from `localStorage`, sets the observed `count` attribute and reveals the menu.
- **When the visitor changes the menu,** only the browser is involved. `attributeChangedCallback()` redraws the list from the commits already loaded, with no new request. Only **Check for new changes** or **Try again** goes back to the network.

### 2. Testing and failure recovery

I tested on the deployed page, [https://thriving-malasada-11cc58.netlify.app/projects/portfolio-site/](https://thriving-malasada-11cc58.netlify.app/projects/portfolio-site/), in Chrome with the DevTools Network panel open.

**When the request succeeded.** The panel showed "Last updated Dec 5, 2026 (today)" and my five most recent commits, newest first. Each one links to the commit on GitHub, with its date and short ID (the top one was `8b356b7`, the commit that added this widget). The status line read "Loaded the latest changes. Showing the 5 most recent."

![Widget after a successful request, showing 5 commits](docs/q2/1-loaded.png)

**Changing the page control.** I changed **Changes to show** from 5 to 3. The list shrank to 3 commits immediately, and the status changed to "Showing the 3 most recent changes."

- The Network panel showed no new request. The component redraws from the commits it already has when its observed `count` attribute changes.
- The menu has a visible blue focus ring while selected.
- After reloading the page, the menu still said 3, restored from `localStorage`.

![Changes to show set to 3, with a focus ring on the menu](docs/q2/2-show-3.png)

**When I blocked the request.** I set the Network panel's throttling to **Offline** and pressed **Check for new changes**.

- The new `commits?per_page=10` request appears in red as failed (0 kB, 3 ms).
- In the widget, the status turned red: "Error: GitHub could not be reached, or sent an unexpected reply. The list below is from the last successful check. Press 'Try again' to retry."
- The button changed to **Try again**.
- The three commits already shown stayed on screen, and the rest of the page was unaffected.

![Request blocked: red failed request in the Network panel and the error message in the widget](docs/q2/3-offline-error.png)

**When I unblocked it and retried.** I set throttling back to **No throttling** and pressed **Try again**, without reloading the page.

- A new `commits` request came back **200**.
- The status returned to "Loaded the latest changes. Showing the 3 most recent.", and the button went back to **Check for new changes**.
- My saved choice of 3 was kept throughout.

![After retrying: new 200 request and the success message](docs/q2/4-retry.png)

**With JavaScript disabled.** I disabled JavaScript from the DevTools command menu and reloaded.

- The Network panel shows only three requests: the page, `styles.css` and `favicon.svg`. No scripts ran and nothing was requested from GitHub.
- The whole write-up, the "Back to all projects" link and the footer links (Email, GitHub, LinkedIn, Experiments) were all there and worked.
- Where the widget would be, a dashed box contains the link **See the recent changes on GitHub**, which opens the same history on GitHub.
- The **Changes to show** menu doesn't appear, since it can't do anything without JavaScript.

![JavaScript disabled: only HTML, CSS and the favicon load, and the fallback link replaces the widget](docs/q2/5-no-js.png)

**Where the code is.**
- **Request and HTTP check:** [`public/repo-activity.js` lines 244–252](public/repo-activity.js#L244-L252).
- **Error message and "Try again" label:** [lines 260–268](public/repo-activity.js#L260-L268), using `describeError()` at [line 348](public/repo-activity.js#L348).
- **Response checks before anything is shown:** `parseCommits()` at [line 307](public/repo-activity.js#L307).
- **Remote text** is only written with `textContent` ([line 292](public/repo-activity.js#L292)). Links must be `https://github.com/…` (`safeGitHubUrl()`, [line 336](public/repo-activity.js#L336)).
- **Redrawing on a `count` change:** `attributeChangedCallback()` at [line 165](public/repo-activity.js#L165).
- **Saved preference:** read and written in [`public/repo-activity-page.js`](public/repo-activity-page.js) (`localStorage` key `repo-activity-count`).
- **No-JS fallback:** the link placed inside `<repo-activity>`, and the menu's `hidden` attribute, in [`src/pages/projects/[slug].astro` lines 46–59](src/pages/projects/%5Bslug%5D.astro#L46-L59).
  - The browser shows a custom element's children as ordinary HTML until a script attaches a shadow root. When `repo-activity.js` runs, the shadow root's content replaces the link.
  - The menu is only un-hidden by [`repo-activity-page.js` line 44](public/repo-activity-page.js#L44), so visitors without JavaScript never see a control that does nothing.

### 3. Technical explanation — B. Fetch and error handling

**"Why didn't fetch() go to catch on 404?"** Because a 404 is still a response. The promise returned by `fetch()` only rejects when no response arrives at all: the network is down, DNS fails, CORS blocks the response, or the request is aborted. When the server answers with any HTTP status, including 404 or 500, `fetch()` resolves with a `Response` whose `ok` property is `false` and whose `status` holds the code. Without a check, the code would carry on and try to read GitHub's error body (`{"message": "Not Found", …}`) as if it were a list of commits.

My component checks this explicitly ([`public/repo-activity.js` lines 244–252](public/repo-activity.js#L244-L252)):

```js
const response = await fetch(url, options);

// fetch() only rejects when no response arrives. An HTTP error
// such as 404 or 403 still resolves, so check the status here.
if (!response.ok) {
    const error = new Error(`HTTP status ${response.status}`);
    error.status = response.status;
    throw error;
}
```

Throwing sends HTTP errors to the same `catch` block as network failures. There, `describeError()` reads `error.status` to choose a message ([line 348](public/repo-activity.js#L348)):

- **404:** "Error: GitHub could not find this repository. Press 'Try again' to retry."
- **403 or 429:** GitHub's rate limit for unauthenticated visitors (60 requests an hour) gets its own message.
- **Timeout:** the request is aborted after 8 seconds with `AbortSignal.timeout()`, which does make `fetch()` reject, with a `TimeoutError`.

In every case the button changes to **Try again**, and any commits already on screen stay.

**Evidence.** To test this, I temporarily changed `repo:` in [`src/content/projects/portfolio-site.md`](src/content/projects/portfolio-site.md) to `efang5/does-not-exist` and ran `npm run dev`. I changed it back before committing.

- **Network panel:** the `commits?per_page=10` request shows status **404** and is marked red. Its initiator is `repo-activity.js`, and its size is about 1.1 kB, which is GitHub's `{"message": "Not Found", …}` body. The server did answer, so `fetch()` resolved. Only the `response.ok` check turned it into an error.

![Network panel: the commits request returns 404, initiated by repo-activity.js](docs/q3/1-network-404.png)

- **What the visitor saw:** the widget showed "Recent changes could not be loaded." with the red status "Error: GitHub could not find this repository. Press 'Try again' to retry." The button read **Try again**, and **Full history on GitHub** stayed available. The rest of the page, including the write-up and the "Back to all projects" link, was unaffected.

![The widget after a 404: error message and Try again button](docs/q3/2-widget-404.png)

Without the `response.ok` check, the code would have gone on to `parseCommits()` with GitHub's error object. Because that object isn't an array, `parseCommits()` would have thrown "Expected a list of commits." The visitor would still have seen an error, but only the generic "unexpected reply" message, and the code would have no way to tell a missing repository apart from a broken response.

### 4. Changed requirement — B. A teammate who knows Markdown needs to add entries

**What exists now.** Adding a project is already Markdown-only: one file in `src/content/projects/` and a rebuild. Required fields are already defined in one place, the Zod schema in [`src/content.config.mjs`](src/content.config.mjs). A missing or malformed field stops the build. When I tested an entry with no `summary` and `end: "2026-13"`, `npm run build` failed with:

```
work → broken data does not match collection schema.
  summary: Required
  end: Use YYYY-MM, for example 2025-06
```

(This test ran before I renamed the collection from `work` to `projects`.)

What's missing is everything before that error: knowing which fields exist, what good values look like, and finding out without running the build yourself.

**What I'd change.**

1. **A copyable template.** Add `src/content/projects/_template.md` with every field, a comment explaining each one, and the body headings I use (Problem, Approach, Result, What I learned, Tech used). Change the loader's pattern in `content.config.mjs` to `"**/[^_]*.md"` so files starting with `_` are never published.
2. **Stricter, friendlier rules in the schema**, which stays the single source of truth:
   - a custom message on every field (for example, "summary: one or two sentences shown on /projects/")
   - a maximum length on `summary` so cards stay short
   - a `.refine()` check that `end` isn't before `start`
   - a `kind` message that lists the allowed values
3. **Contributor docs.** A short "Adding a project" section in the README, with a table generated from the same fields, and the commands `npm run dev` (preview while writing) and `npm run build` (the real check).
4. **Catch problems before merge.** A GitHub Actions workflow, `.github/workflows/build.yml`, runs `npm ci && npm run build` on every pull request. The teammate can edit Markdown on GitHub, open a PR and see a red ✗ with the schema message if something is missing. A Netlify deploy preview lets them see the new page before it goes live.

**What changes for the teammate and for me.** The teammate copies a file, fills in fields that are explained right next to them, and gets told exactly what's wrong. They never touch a template or any JavaScript. I review content in a PR instead of fixing broken builds after the fact.

**Tradeoff.** Stricter rules mean more builds fail for small things, like a slightly long summary, and every new rule is another thing a teammate can trip on. A CI check also adds a wait to every PR. I'd keep strict checks for what breaks pages (missing fields, bad dates, unknown `kind`) and keep length limits generous.

**How I'd test it.** For each rule, create a deliberately broken copy of the template and confirm `npm run build` fails with a readable message that names the field. The cases:

- missing `summary`
- `end` before `start`
- `kind: hobby`
- an empty `tags` list

Then confirm the untouched `_template.md` does not appear in `dist/projects/`. Confirm that a correct copy adds exactly one card on `/projects/` and one new page. Finally, open a PR containing a broken entry and confirm the Actions check fails, then fix it and confirm it passes.

### 5. Evaluate an AI code review

> **TODO:**
> 1. Give an AI assistant a short excerpt with the prompt from the assignment. A good choice is `parseCommits()` in `public/repo-activity.js` (lines 307–333) or the template [`src/pages/projects/[slug].astro`](src/pages/projects/%5Bslug%5D.astro).
> 2. Screenshot the full response, save it as `docs/ai-review.png`, and commit it.
> 3. Then answer: what did it recommend, and which code supports or contradicts its reasoning? Would you adopt, revise or reject it, and what would you test first?

![AI code review of my portfolio code](docs/ai-review.png)

**What the AI recommended:** _TODO_

**Adopt, revise or reject, and why:** _TODO_

**What I would test before changing it:** _TODO_

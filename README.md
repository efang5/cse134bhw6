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
| `src/pages/explore/` and `public/explore.js` | Extra credit: the Project Explorer single-page app |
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

I gave an AI assistant the prompt from the assignment and the `parseCommits()` method from [`public/repo-activity.js`](public/repo-activity.js#L306-L333) (lines 306–333). Its full response is below.

![AI review, part 1: what makes the code maintainable](docs/ai-review-1.png)
![AI review, part 2: the suggested parseCommit refactor](docs/ai-review-2.png)
![AI review, part 3: benefit, tradeoff and proposed tests](docs/ai-review-3.png)
![AI review, part 4: remaining tests, the \r edge case and context it asked for](docs/ai-review-4.png)

**What the AI recommended.** It said the method is easy to maintain because it validates GitHub's data in one place and returns a fixed `{ sha, message, date, url }` shape. It suggested moving the checks for one commit into a separate `parseCommit(item, index)` method, so errors say which commit failed (for example, "Commit 4 is missing its date"). It also suggested Node tests written before and after the change.

**Where my code supports its reasoning.**
- **The fixed shape is real.** `parseCommits()` returns only those four fields, and `showCommits()` ([line 274](public/repo-activity.js#L274)) uses nothing else. A change to GitHub's format would only touch this method.
- **Optional chaining.** `item?.commit?.message` does turn a missing nested object into my own error instead of a `TypeError`.
- **The tradeoff it raised is accurate.** `.map()` throws on the first bad item ([line 311](public/repo-activity.js#L311)), so one malformed commit hides all of them.
- **The `\r` edge case is real.** I ran it: `"Fix nav\r\nBody".trim().split("\n")[0]` returns `"Fix nav\r"`. It matters very little in practice, since Git stores `\n` line endings and a trailing `\r` in `textContent` is invisible.

**Where my code contradicts it.**
- **"Debugging starts in the right place" only applies to the console.** The `catch` block ([line 260](public/repo-activity.js#L260)) passes errors to `describeError()` ([line 348](public/repo-activity.js#L348)), which only checks timeouts and HTTP status codes. Every validation error, including the one that would name "Commit 4", becomes the visitor message "GitHub could not be reached, or sent an unexpected reply" ([line 361](public/repo-activity.js#L361)). The specific text only appears in the console through `console.error` ([line 261](public/repo-activity.js#L261)). So the benefit is real, but it's for me as the developer, not for visitors.
- **It describes "a 30-item response".** My code requests `per_page=10` ([line 243](public/repo-activity.js#L243)) and caps the list at `MAX_COMMITS = 10` ([line 20](public/repo-activity.js#L20)).
- **One of its examples is already done.** It names "show the short SHA" as a likely next change, but `showCommits()` already shows it ([line 297](public/repo-activity.js#L297)).
- **Its tests can't run as written.** `RepoActivity` and `MAX_COMMITS` are defined inside an IIFE in a classic script (lines 17–384), so Node can't `import` them, and the project has no test setup. Using them would mean turning the file into an ES module or exporting a test hook. That's a bigger change than the refactor itself.

**My decision: revise.**
- **I'd take** the commit position in error messages, without the new method. `.map()` already passes an index, so the change is `.map((item, index) => …)` and adding ``` `Commit ${index + 1}` ``` to each `throw`. That gets the debugging benefit with no extra indirection.
- **I'd skip** the separate `parseCommit` method for now. The function is about 25 lines and used in one place, and the AI itself says the split "mostly pays off once the function grows or gets tests". I'd revisit it if the widget starts showing more fields.
- **I'd add a comment** above the `.map()` saying that rejecting the whole list on one bad commit is intentional. A partial list could quietly hide a problem with GitHub's response, and the error state already offers a retry. This was the AI's own suggestion, and I agree with it.
- **I'd leave the `\r` split alone,** since it can't happen with how Git stores messages and isn't visible if it did.

**How I'd test it before and after.** Instead of Node, I'd call the real method in the browser, where it already runs. On [the deployed project page](https://thriving-malasada-11cc58.netlify.app/projects/portfolio-site/), the DevTools console can reach it through the registered element:

```js
const parse = customElements.get("repo-activity").parseCommits;
const good = { sha: "a1b2c3d", html_url: "https://github.com/efang5/cse134bhw6/commit/a1b2c3d",
               commit: { message: "Fix nav\n\nBody", committer: { date: "2026-11-01T10:00:00Z" } } };
parse([good]);                                   // → [{ sha, message: "Fix nav", date, url }]
parse([{ ...good, commit: { message: "x", author: { date: "2026-11-02T00:00:00Z" } } }])[0].date; // author-date fallback
for (const bad of [{}, [{ ...good, sha: "nope" }], [{ ...good, html_url: "https://evil.example/" }], [good, { ...good, commit: {} }]]) {
  try { parse(bad); console.log("NOT rejected", bad); } catch (e) { console.log(e.message); }
}
```

1. **Before the change:** run it and record the output. I've done this on the deployed page with the current code. The output was:

   ```
   [{"sha":"a1b2c3d","message":"Fix nav","date":"2026-11-01T10:00:00Z","url":"https://github.com/efang5/cse134bhw6/commit/a1b2c3d"}]
   2026-11-02T00:00:00Z
   Expected a list of commits.
   A commit is missing its id.
   A commit link is not a GitHub URL.
   A commit is missing its message.
   ```
2. **After the change:** run it again. Valid input should return exactly the same objects, and every bad input should still be rejected. Only the error wording should differ: the last case should change from "A commit is missing its message." to "Commit 2 is missing its message."
3. **On the page:** load it normally and confirm the commits still appear, then repeat the 404 and offline checks from Questions 2 and 3. That confirms the caller still shows the same visitor messages and **Try again** button.


## Extra credit: Project Explorer (single-page app)

**Deployed:** [https://thriving-malasada-11cc58.netlify.app/explore/](https://thriving-malasada-11cc58.netlify.app/explore/). It's linked from the [Projects page](https://thriving-malasada-11cc58.netlify.app/projects/).

**Visitor task.** A recruiter asks "Have you used React?" or "React *and* Python?". They tick skills, choose **any** or **all**, and get the matching projects, each linking to its write-up. The skill list and project data come from the same Markdown collection as the Projects pages: `src/pages/explore/index.astro` builds the checkboxes, and `src/pages/explore/projects.json.js` builds `/explore/projects.json`.

**Views and URLs.**
- **Two views** on one page: the **search** form and the **results**. JavaScript switches between them without reloading.
- **A shareable results URL**, for example [`/explore/?skill=React&skill=Python&match=all`](https://thriving-malasada-11cc58.netlify.app/explore/?skill=React&skill=Python&match=all). Pasting or refreshing it rebuilds the same results.
- **Back and Forward** move between the search and the results. Returning to the search view keeps the checked skills.
- **No match** shows a clear message. For example, Astro *and* React gives "None of my projects use all of Astro and React…".
- **Core pages** stay available through ordinary links: the nav, each result's title, and "See all projects".
- **Without JavaScript** the page explains that the explorer needs it and links to `/projects/`.

**Implementation notes** (all in [`public/explore.js`](public/explore.js)):

| What | Where |
| --- | --- |
| Submit handler | `onSubmit(event)`, [line 60](public/explore.js#L60). It is registered with `el.form.addEventListener("submit", onSubmit)` and calls `event.preventDefault()` at [line 63](public/explore.js#L63). It reads the values with `FormData` (`getAll("skill")`, `get("match")`) and checks the app's own rule that at least one skill is chosen. |
| Loading message | `search()`, [line 82](public/explore.js#L82). It shows "Searching my projects…" and marks the button `aria-disabled` while the request runs. |
| `fetch()` call | `validateInputs()`, [lines 116–126](public/explore.js#L116-L126). It uses method `"POST"`, header `Content-Type: application/json`, and body `JSON.stringify({ inputs: inputs })`, for example `{"inputs":{"skills":["React","Python"],"match":"all"}}`. It is sent to `https://api.oq-134b.site/validate-inputs` with an 8-second timeout. |
| Status check | `if (!response.ok)` at [line 137](public/explore.js#L137). A 400 shows the endpoint's own `error` text. A network failure or timeout shows a connection message. Both show **Try again**, which resends the same inputs ([line 44](public/explore.js#L44)). |
| Using the returned values | [Line 143](public/explore.js#L143) onward reads `data.inputs.skills` and `data.inputs.match` from the response and checks their shape. Only those returned values build the results. |
| Updating the result | `history.pushState()` at [line 98](public/explore.js#L98) records the results URL. `showResults()` at [line 245](public/explore.js#L245) filters the projects, sets the heading and summary, builds each card with `textContent` ([line 265](public/explore.js#L265)), switches views and moves focus to the results heading. |
| Back, Forward and shared URLs | The `popstate` listener ([line 50](public/explore.js#L50)) and `showViewForUrl()` ([line 174](public/explore.js#L174)) read the URL with `inputsFromUrl()`. Back and Forward reuse the validated inputs saved in `history.state`. A pasted or refreshed URL sends the same POST again to rebuild the results. |

**What would happen without `preventDefault()`?** The browser would carry out the form's default submission. This form has no `action` or `method`, so it would do a GET to the current page with the inputs in the query string, for example `/explore/?skill=React&match=any`, which is a full page load. The page would unload while `fetch()` was still pending, so the POST would usually be cancelled. There would be no loading message, no use of the endpoint's reply, and an extra history entry from a reload instead of `pushState`. The new page would load and `showViewForUrl()` would then send the request again, so the search would appear to work, but only by reloading the page, which is exactly what the assignment rules out.

**How I checked it** (headless Chromium against the built site, with the endpoint responding the way the real one does; I also called the real endpoint from the deployed site):
- The POST sends `{"inputs":{"skills":["React"],"match":"any"}}` with `Content-Type: application/json`, and the page doesn't reload.
- Back returns to the search form with React still checked. Forward shows the results again without a new request.
- A results URL opened in a new tab, and then refreshed, shows the same results with the boxes checked.
- Submitting with no skill shows "Choose at least one skill…" and sends no request.
- Going offline shows an error and **Try again**, and the retry works without reloading.
- A 400 shows the endpoint's message.
- A result's title link opens the project page, and Back returns to the results.

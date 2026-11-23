| Field | Value |
| --- | --- |
| Repository URL | https://github.com/efang5/cse134bhw5 |
| Deployed URL | https://extraordinary-dieffenbachia-397132.netlify.app/ |
| Component page | https://extraordinary-dieffenbachia-397132.netlify.app/facts.html |

## Homework 5

The Web Component lives on **`facts.html`** (linked as "Fact Finder" in the main navigation and from the home page).

- `fact-panel.js` - defines `<fact-panel>`: builds its interface with DOM methods, moves through facts, requests facts from the Useless Facts API, and watches the `compact` attribute (Parts 1 and 2)
- `fact-panel-page.js` - the "Switch to compact view" button outside the component, which toggles `compact` and saves the choice in `localStorage` under `hw5-fact-panel-mode` (Parts 1 and 3)
- `styles.css` - the `fact-panel { --fact-panel-* }` block passes the site's theme colors into the component (Part 3)
- `theme.js` - light/dark theme switch from Homework 4

### Static site generator exercise (Part 4)

The Astro exercise is in **`ssg-exercise/`**. It builds two pages from this portfolio, **Home** (`/`) and **About** (`/about/`), which share one footer component (`src/components/Footer.astro`). Install, build and preview commands are in [`ssg-exercise/README.md`](ssg-exercise/README.md).

`practice/` holds the `sample.json` fetch practice from Part 2 (not part of the graded component).

## Design note

**What the visitor wants.** A quick, low-stakes bit of fun: read a surprising fact, get another one, and flip back to one they liked.

**One action, traced: pressing "Get a fact".**

1. The visitor picks "Random fact" or "Today's fact" in the select menu and activates **Get a fact** (click, Enter or Space).
2. The button's click listener calls `loadFact()`. If a request is already running, it returns; otherwise it marks the button `aria-disabled="true"`, disables the select, and writes "Loading a random fact…" into the `role="status"` paragraph so screen readers announce it.
3. `fetch()` sends a GET request to `https://uselessfacts.jsph.pl/api/v2/facts/random` (or `/today`) with an 8-second timeout.
4. The response is checked: `response.ok` must be true, the body must parse as JSON, and `text` and `id` must be non-empty strings. `source_url` is only used if it parses as an `http:` or `https:` URL.
5. On success the fact is added to the component's list, `showFact()` updates the fact paragraph, the source line and "Fact N of M" using `textContent` (so remote text is never parsed as HTML), and the status says "Loaded a random fact. Showing fact N of M." Today's fact is the same all day, so if its `id` was already loaded the panel jumps to it instead of adding a copy.
6. Either way, a `finally` block re-enables the controls.

**What the visitor sees.**

- *While waiting:* the status reads "Loading…" with an accent bar, and the button is dimmed but keeps keyboard focus.
- *On success:* the new fact replaces the old one, the position counter updates, and the status confirms what loaded.
- *On failure* (offline, HTTP error, bad JSON or missing fields): the current fact stays on screen, the status turns red and starts with "Error:", and the button changes to **Try again**. A successful retry clears the error and puts the label back to "Get a fact". The rest of the page is unaffected.

**The page control.** The **Switch to compact view** button outside the component calls `toggleAttribute("compact")` on `<fact-panel>`. Because `compact` is in `observedAttributes`, the component responds: the intro and source lines hide and the panel tightens. The choice is saved in `localStorage`; on load it is read back, checked against `"compact"` / `"expanded"`, and applied through the same function the button uses. If storage can't be read the panel starts expanded; if it can't be written the toggle still works for the current page.

**Without JavaScript.** A `<noscript>` message sits where the widget would be; navigation and every other page still work.

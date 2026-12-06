/* Ethan Fang - Homework 6, Part 3
   <repo-activity repo="owner/name" count="5">: a Web Component that shows the
   latest commits to a public GitHub repository, so a visitor can see when a
   project last changed and open the exact change on GitHub.

   - Requests up to MAX_COMMITS commits from the GitHub REST API with fetch()
     when it is added to the page, and again when the visitor asks for it.
   - Checks the HTTP status and every field it uses, and writes remote text
     with textContent so it is never parsed as HTML.
   - Watches a "count" attribute (how many commits to show). The page sets it
     from a control outside the component; changing it redraws the list from
     the commits already loaded, without another request.
   - Light DOM children are the fallback: they show when JavaScript is off,
     and are replaced by the shadow tree once the component runs.
   - Colors come from CSS custom properties set in styles.css. */

(function () {
    const API_BASE = "https://api.github.com/repos/";
    const REQUEST_TIMEOUT_MS = 8000;
    const MAX_COMMITS = 10;
    const DEFAULT_COUNT = 5;
    const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;

    const STYLES = `
        :host {
            display: block;
            margin: 1rem 0 1.5rem;
        }

        .panel {
            color: var(--repo-activity-text, #1f2933);
            background-color: var(--repo-activity-background, #f3f4f6);
            border: 2px solid var(--repo-activity-accent, #1d4ed8);
            border-radius: var(--repo-activity-radius, 0.5rem);
            padding: 1rem 1.25rem;
        }

        .updated {
            margin: 0 0 0.5rem;
            font-weight: bold;
        }

        ol {
            margin: 0;
            padding: 0;
            list-style: none;
        }

        li {
            padding: 0.6rem 0;
            border-top: 1px solid var(--repo-activity-border, #6b7280);
        }

        li:first-child {
            border-top: none;
        }

        .message {
            display: block;
            font-weight: bold;
        }

        .meta {
            display: block;
            color: var(--repo-activity-muted-text, #4b5563);
            font-size: 0.95rem;
        }

        code {
            font-size: 0.9em;
        }

        a {
            color: var(--repo-activity-accent, #1d4ed8);
        }

        .controls {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.5rem 1rem;
            margin-top: 0.75rem;
        }

        button {
            font: inherit;
            color: var(--repo-activity-button-text, #ffffff);
            background-color: var(--repo-activity-accent, #1d4ed8);
            border: 2px solid var(--repo-activity-accent, #1d4ed8);
            border-radius: 0.25rem;
            padding: 0.4em 0.9em;
            cursor: pointer;
        }

        button:hover {
            text-decoration: underline;
        }

        /* aria-disabled keeps the button focusable while a request runs,
           so keyboard focus is not lost. */
        button[aria-disabled="true"] {
            opacity: 0.6;
            cursor: progress;
        }

        a:focus-visible,
        button:focus-visible {
            outline: 3px solid var(--repo-activity-focus, #1d4ed8);
            outline-offset: 3px;
        }

        .status {
            margin: 0.75rem 0 0;
            padding-left: 0.5rem;
            border-left: 4px solid transparent;
        }

        .status[data-state="loading"] {
            border-left-color: var(--repo-activity-accent, #1d4ed8);
        }

        .status[data-state="success"] {
            border-left-color: var(--repo-activity-success, #15803d);
        }

        .status[data-state="error"] {
            color: var(--repo-activity-error, #b91c1c);
            border-left-color: var(--repo-activity-error, #b91c1c);
            font-weight: bold;
        }
    `;

    const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
    const relativeFormat = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });

    class RepoActivity extends HTMLElement {
        static get observedAttributes() {
            return ["count"];
        }

        constructor() {
            super();
            this.attachShadow({ mode: "open" });
            this.commits = null;      // null until the first successful request
            this.isLoading = false;
            this.hasRendered = false;
        }

        connectedCallback() {
            if (this.hasRendered) {
                return;
            }
            this.repo = this.getAttribute("repo") || "";
            this.render();
            this.hasRendered = true;

            if (!REPO_PATTERN.test(this.repo)) {
                this.setStatus("Error: this widget is missing a valid repository name.", "error");
                this.refreshButton.hidden = true;
                return;
            }
            this.loadCommits();
        }

        attributeChangedCallback(name) {
            if (name === "count" && this.hasRendered && this.commits) {
                this.showCommits();
                this.setStatus(`Showing the ${this.visibleCount()} most recent changes.`, "success");
            }
        }

        // How many commits to show, from the observed attribute (1 to MAX_COMMITS).
        visibleCount() {
            const value = Number.parseInt(this.getAttribute("count"), 10);
            if (!Number.isFinite(value)) {
                return DEFAULT_COUNT;
            }
            return Math.min(Math.max(value, 1), MAX_COMMITS);
        }

        // Build the interface with DOM methods.
        render() {
            const style = document.createElement("style");
            style.textContent = STYLES;

            const panel = document.createElement("div");
            panel.className = "panel";

            this.updatedEl = document.createElement("p");
            this.updatedEl.className = "updated";

            this.listEl = document.createElement("ol");
            this.listEl.setAttribute("aria-label", "Recent commits, newest first");

            const controls = document.createElement("div");
            controls.className = "controls";

            this.refreshButton = document.createElement("button");
            this.refreshButton.type = "button";
            this.refreshButton.textContent = "Check for new changes";
            this.refreshButton.addEventListener("click", () => this.loadCommits());

            const historyLink = document.createElement("a");
            historyLink.href = REPO_PATTERN.test(this.repo)
                ? `https://github.com/${this.repo}/commits`
                : "https://github.com/";
            historyLink.textContent = "Full history on GitHub";

            controls.append(this.refreshButton, historyLink);

            // Status area announced by assistive technology.
            this.statusEl = document.createElement("p");
            this.statusEl.className = "status";
            this.statusEl.setAttribute("role", "status");

            panel.append(this.updatedEl, this.listEl, controls, this.statusEl);
            this.shadowRoot.append(style, panel);
        }

        setStatus(message, state) {
            this.statusEl.textContent = message;
            this.statusEl.dataset.state = state;
        }

        setLoading(isLoading) {
            this.isLoading = isLoading;
            this.refreshButton.setAttribute("aria-disabled", String(isLoading));
        }

        async loadCommits() {
            if (this.isLoading) {
                return;
            }
            this.setLoading(true);
            this.setStatus("Loading recent changes from GitHub…", "loading");

            try {
                const options = { headers: { Accept: "application/vnd.github+json" } };
                if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
                    options.signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
                }

                const url = `${API_BASE}${this.repo}/commits?per_page=${MAX_COMMITS}`;
                const response = await fetch(url, options);

                // fetch() only rejects when no response arrives. An HTTP error
                // such as 404 or 403 still resolves, so check the status here.
                if (!response.ok) {
                    const error = new Error(`HTTP status ${response.status}`);
                    error.status = response.status;
                    throw error;
                }

                const data = await response.json();
                this.commits = RepoActivity.parseCommits(data);

                this.showCommits();
                this.setStatus(`Loaded the latest changes. Showing the ${this.visibleCount()} most recent.`, "success");
                this.refreshButton.textContent = "Check for new changes";
            } catch (error) {
                console.error("Could not load recent changes.", error);
                const kept = this.commits ? " The list below is from the last successful check." : "";
                this.setStatus(`Error: ${RepoActivity.describeError(error)}${kept} Press “Try again” to retry.`, "error");
                this.refreshButton.textContent = "Try again";
                if (!this.commits) {
                    this.updatedEl.textContent = "Recent changes could not be loaded.";
                }
            } finally {
                this.setLoading(false);
            }
        }

        // Draw the first visibleCount() commits and the "last updated" line.
        showCommits() {
            const commits = this.commits.slice(0, this.visibleCount());

            this.updatedEl.replaceChildren();
            if (this.commits.length === 0) {
                this.updatedEl.textContent = "This repository has no commits yet.";
            } else {
                const latest = this.commits[0].date;
                this.updatedEl.append("Last updated ", RepoActivity.timeElement(latest),
                    ` (${RepoActivity.relativeTime(latest)})`);
            }

            const items = commits.map((commit) => {
                const item = document.createElement("li");

                const link = document.createElement("a");
                link.className = "message";
                link.href = commit.url;
                link.textContent = commit.message;

                const meta = document.createElement("span");
                meta.className = "meta";
                const sha = document.createElement("code");
                sha.textContent = commit.sha.slice(0, 7);
                meta.append(RepoActivity.timeElement(commit.date), " · commit ", sha);

                item.append(link, meta);
                return item;
            });
            this.listEl.replaceChildren(...items);
        }

        // Check the fields we use and return clean commit objects.
        static parseCommits(data) {
            if (!Array.isArray(data)) {
                throw new Error("Expected a list of commits.");
            }
            return data.slice(0, MAX_COMMITS).map((item) => {
                const sha = item?.sha;
                const message = item?.commit?.message;
                const date = item?.commit?.committer?.date || item?.commit?.author?.date;
                const url = RepoActivity.safeGitHubUrl(item?.html_url);

                if (typeof sha !== "string" || !/^[0-9a-f]{7,40}$/.test(sha)) {
                    throw new Error("A commit is missing its id.");
                }
                if (typeof message !== "string" || message.trim() === "") {
                    throw new Error("A commit is missing its message.");
                }
                if (typeof date !== "string" || Number.isNaN(Date.parse(date))) {
                    throw new Error("A commit is missing its date.");
                }
                if (!url) {
                    throw new Error("A commit link is not a GitHub URL.");
                }

                // Only the first line of the message, the commit's title.
                return { sha, message: message.trim().split("\n")[0], date, url };
            });
        }

        // Only allow links to github.com over HTTPS.
        static safeGitHubUrl(value) {
            if (typeof value !== "string") {
                return null;
            }
            try {
                const url = new URL(value);
                return url.protocol === "https:" && url.hostname === "github.com" ? url.href : null;
            } catch (error) {
                return null;
            }
        }

        static describeError(error) {
            if (error?.name === "TimeoutError") {
                return "GitHub took too long to answer.";
            }
            if (error?.status === 403 || error?.status === 429) {
                return "GitHub's hourly limit for visitors has been reached, so it may not answer for a while.";
            }
            if (error?.status === 404) {
                return "GitHub could not find this repository.";
            }
            if (error?.status) {
                return `GitHub answered with an error (${error.status}).`;
            }
            return "GitHub could not be reached, or sent an unexpected reply.";
        }

        static timeElement(isoDate) {
            const time = document.createElement("time");
            time.dateTime = isoDate;
            time.textContent = dateFormat.format(new Date(isoDate));
            return time;
        }

        static relativeTime(isoDate) {
            const days = Math.round((Date.parse(isoDate) - Date.now()) / 86400000);
            if (Math.abs(days) < 1) {
                return "today";
            }
            if (Math.abs(days) < 30) {
                return relativeFormat.format(days, "day");
            }
            return relativeFormat.format(Math.round(days / 30), "month");
        }
    }

    customElements.define("repo-activity", RepoActivity);
})();

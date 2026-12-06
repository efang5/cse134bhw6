/* Ethan Fang - Homework 6, extra credit
   Project Explorer: a small single-page app at /explore/.

   Two views share one page:
     - search view:  a form of skill checkboxes and "any" / "all"
     - results view: the projects that use those skills
   Submitting the form POSTs the inputs as JSON to the course endpoint, which
   validates them and sends them back. The results view is built from the
   values the endpoint returned, without reloading the page.

   Each results view has its own URL, e.g. /explore/?skill=React&match=any.
   pushState adds an entry for each search, so Back and Forward move between
   views, and pasting or refreshing a results URL rebuilds the same results. */

(function () {
    const ENDPOINT = "https://api.oq-134b.site/validate-inputs";
    const PROJECTS_URL = "/explore/projects.json";
    const MATCHES = ["any", "all"];
    const MAX_SKILLS = 20;
    const REQUEST_TIMEOUT_MS = 8000;

    let projects = null;     // loaded once from projects.json, then reused
    let lastInputs = null;   // inputs of the last request, for "Try again"
    let isLoading = false;
    const el = {};

    document.addEventListener("DOMContentLoaded", function () {
        el.app = document.querySelector("#explorer");
        el.form = document.querySelector("#explore-form");
        el.submit = el.form.querySelector('button[type="submit"]');
        el.searchView = document.querySelector("#search-view");
        el.searchHeading = document.querySelector("#search-heading");
        el.resultsView = document.querySelector("#results-view");
        el.resultsHeading = document.querySelector("#results-heading");
        el.summary = document.querySelector("#results-summary");
        el.noMatch = document.querySelector("#no-match");
        el.list = document.querySelector("#results-list");
        el.changeSearch = document.querySelector("#change-search");
        el.status = document.querySelector("#status-text");
        el.retry = document.querySelector("#retry");

        el.form.addEventListener("submit", onSubmit);
        el.changeSearch.addEventListener("click", onChangeSearch);
        el.retry.addEventListener("click", function () {
            if (lastInputs) {
                search(lastInputs, "push");
            }
        });
        // Back and Forward: show whatever view the new URL describes.
        window.addEventListener("popstate", function () {
            showViewForUrl(true);
        });

        el.app.hidden = false;
        showViewForUrl(false);
    });

    // ---------- Form submission ----------

    function onSubmit(event) {
        // Stop the browser's own form submission. Without this, the page
        // would navigate away (a full reload) before fetch() could run.
        event.preventDefault();

        const data = new FormData(el.form);
        const skills = data.getAll("skill");
        const match = data.get("match");

        // A rule specific to this app: at least one skill.
        if (skills.length === 0) {
            setStatus("Choose at least one skill to search for.", "error");
            el.form.querySelector('input[name="skill"]').focus();
            return;
        }

        search({ skills, match: MATCHES.includes(match) ? match : "any" }, "push");
    }

    // Send the inputs, then show the results and record them in the URL.
    // historyMode is "push" for a new search, "replace" when rebuilding the
    // view for a URL that is already in the address bar.
    async function search(inputs, historyMode) {
        if (isLoading) {
            return;
        }
        lastInputs = inputs;
        setLoading(true);
        setStatus("Searching my projects…", "loading");

        try {
            const validated = await validateInputs(inputs);
            if (!projects) {
                projects = await loadProjects();
            }

            const url = urlFor(validated);
            if (historyMode === "push") {
                history.pushState({ inputs: validated }, "", url);
            } else {
                history.replaceState({ inputs: validated }, "", url);
            }

            setForm(validated);
            showResults(validated, true);
            setStatus("", "idle");
        } catch (error) {
            console.error("The search failed.", error);
            showSearch(false);
            setStatus(`Error: ${error.userMessage || "The search could not be completed. Check your connection."} Press “Try again” to retry.`, "error", true);
        } finally {
            setLoading(false);
        }
    }

    // POST the inputs as JSON and return the validated values from the reply.
    async function validateInputs(inputs) {
        const options = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ inputs: inputs })
        };
        if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
            options.signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
        }

        const response = await fetch(ENDPOINT, options);

        // fetch() resolves even for 400 or 500, so check the status. The
        // endpoint explains a 400 in an "error" field; read it if we can.
        let data = null;
        try {
            data = await response.json();
        } catch (error) {
            data = null;
        }

        if (!response.ok) {
            throw withMessage(new Error(`HTTP status ${response.status}`),
                typeof data?.error === "string" ? `The server rejected the search: ${data.error}` : `The server answered with an error (${response.status}).`);
        }

        // Use only what the endpoint sent back, after checking its shape.
        const skills = data?.inputs?.skills;
        const match = data?.inputs?.match;
        if (!Array.isArray(skills) || skills.length === 0 ||
            !skills.every((skill) => typeof skill === "string" && skill.trim() !== "") ||
            !MATCHES.includes(match)) {
            throw withMessage(new Error("Unexpected reply"), "The server sent an unexpected reply.");
        }
        return { skills: skills.map((skill) => skill.trim()), match: match };
    }

    async function loadProjects() {
        const response = await fetch(PROJECTS_URL);
        if (!response.ok) {
            throw withMessage(new Error(`HTTP status ${response.status}`), "My project list could not be loaded.");
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw withMessage(new Error("Expected a list"), "My project list could not be loaded.");
        }
        return data;
    }

    function withMessage(error, userMessage) {
        error.userMessage = userMessage;
        return error;
    }

    // ---------- Views and URLs ----------

    // Read the current URL and show the matching view. Called on first load
    // (moveFocus false) and on Back/Forward (moveFocus true).
    function showViewForUrl(moveFocus) {
        const inputs = inputsFromUrl(location.search);
        if (!inputs) {
            showSearch(moveFocus);
            setStatus("", "idle");
            return;
        }

        setForm(inputs);
        // Back/Forward to a search we already validated: reuse its saved result.
        const saved = history.state && history.state.inputs;
        if (moveFocus && saved && projects) {
            showResults(saved, true);
            setStatus("", "idle");
            return;
        }
        // A pasted or refreshed results URL: run the same search again.
        search(inputs, "replace");
    }

    function onChangeSearch(event) {
        // Go back to the search view without a reload. The form still holds
        // the last search, so the visitor can adjust it.
        event.preventDefault();
        history.pushState({}, "", location.pathname);
        showSearch(true);
        setStatus("", "idle");
    }

    function inputsFromUrl(query) {
        const params = new URLSearchParams(query);
        const skills = params.getAll("skill")
            .map((skill) => skill.trim())
            .filter((skill) => skill !== "")
            .slice(0, MAX_SKILLS);
        if (skills.length === 0) {
            return null;
        }
        const match = MATCHES.includes(params.get("match")) ? params.get("match") : "any";
        return { skills, match };
    }

    function urlFor(inputs) {
        const params = new URLSearchParams();
        for (const skill of inputs.skills) {
            params.append("skill", skill);
        }
        params.set("match", inputs.match);
        return `${location.pathname}?${params}`;
    }

    // Put a search back into the form, e.g. after Back or a shared link.
    function setForm(inputs) {
        const wanted = inputs.skills.map((skill) => skill.toLowerCase());
        for (const box of el.form.querySelectorAll('input[name="skill"]')) {
            box.checked = wanted.includes(box.value.toLowerCase());
        }
        for (const radio of el.form.querySelectorAll('input[name="match"]')) {
            radio.checked = radio.value === inputs.match;
        }
    }

    function showSearch(moveFocus) {
        el.resultsView.hidden = true;
        el.searchView.hidden = false;
        document.title = "Project Explorer | Ethan Fang";
        if (moveFocus) {
            el.searchHeading.focus();
        }
    }

    function showResults(inputs, moveFocus) {
        const wanted = inputs.skills.map((skill) => skill.toLowerCase());
        const matches = projects.filter((project) => {
            const tags = project.tags.map((tag) => tag.toLowerCase());
            return inputs.match === "all"
                ? wanted.every((skill) => tags.includes(skill))
                : wanted.some((skill) => tags.includes(skill));
        });

        const skillText = joinSkills(inputs.skills, inputs.match === "all" ? "and" : "or");
        el.resultsHeading.textContent = `Projects using ${skillText}`;
        el.summary.textContent = `${matches.length} of ${projects.length} projects match.`;

        el.noMatch.hidden = matches.length > 0;
        el.noMatch.textContent = inputs.match === "all" && inputs.skills.length > 1
            ? `None of my projects use all of ${skillText}. Try “any of these skills”, or choose fewer skills.`
            : `None of my projects use ${skillText} yet. Try another skill, or see all projects.`;

        // Build each card with DOM methods and textContent, so project text
        // is never parsed as HTML.
        el.list.replaceChildren(...matches.map(projectCard));

        el.searchView.hidden = true;
        el.resultsView.hidden = false;
        document.title = `Projects using ${skillText} | Ethan Fang`;
        if (moveFocus) {
            el.resultsHeading.focus();
        }
    }

    function projectCard(project) {
        const article = document.createElement("article");

        const heading = document.createElement("h3");
        const link = document.createElement("a");
        link.href = project.url;          // a path from my own projects.json
        link.textContent = project.title;
        heading.append(link);

        const summary = document.createElement("p");
        summary.textContent = project.summary;

        const tags = document.createElement("ul");
        tags.className = "tag-list";
        for (const tag of project.tags) {
            const item = document.createElement("li");
            item.textContent = tag;
            tags.append(item);
        }

        article.append(heading, summary, tags);
        return article;
    }

    // ["A"] -> "A";  ["A", "B"] -> "A or B";  ["A", "B", "C"] -> "A, B or C"
    function joinSkills(skills, word) {
        if (skills.length === 1) {
            return skills[0];
        }
        return `${skills.slice(0, -1).join(", ")} ${word} ${skills[skills.length - 1]}`;
    }

    // ---------- Status ----------

    function setStatus(message, state, showRetry) {
        el.status.textContent = message;
        el.status.dataset.state = state;
        el.retry.hidden = !showRetry;
    }

    function setLoading(loading) {
        isLoading = loading;
        // aria-disabled keeps the button focusable while a request runs.
        el.submit.setAttribute("aria-disabled", String(loading));
        el.retry.setAttribute("aria-disabled", String(loading));
    }
})();

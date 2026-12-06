/* Ethan Fang - Homework 5, Parts 1 and 2
   <fact-panel>: a Web Component that shows useless facts.

   - Starts with two sample facts stored in JavaScript (Part 1).
   - "Previous" / "Next" move through the facts already loaded.
   - "Get a fact" requests a random fact or today's fact from the
     Useless Facts API with fetch() and adds it to the list (Part 2).
   - Watches a "compact" attribute. When it is present, the source line
     and the intro text are hidden (Part 1, observed attribute).
   - Colors come from CSS custom properties that the portfolio stylesheet
     sets on the <fact-panel> element (Part 3). */

(function () {
    const API_BASE = "https://uselessfacts.jsph.pl/api/v2/facts/";
    const REQUEST_TIMEOUT_MS = 8000;

    // Part 1: local sample data, shown before any network request.
    const SAMPLE_FACTS = [
        {
            id: "sample-1",
            text: "Honey never spoils. Archaeologists have found edible honey in ancient Egyptian tombs.",
            source: "Sample fact stored in fact-panel.js",
            sourceUrl: null
        },
        {
            id: "sample-2",
            text: "A group of flamingos is called a flamboyance.",
            source: "Sample fact stored in fact-panel.js",
            sourceUrl: null
        }
    ];

    // Styles live inside the shadow tree. Every color reads a custom
    // property that the page can set, with a fallback so the component
    // still looks reasonable on a page that sets nothing.
    const STYLES = `
        :host {
            display: block;
            margin: 1.5rem 0;
        }

        .panel {
            color: var(--fact-panel-text, #1f2933);
            background-color: var(--fact-panel-background, #f3f4f6);
            border: 2px solid var(--fact-panel-accent, #1d4ed8);
            border-radius: var(--fact-panel-radius, 0.5rem);
            padding: 1rem 1.25rem;
        }

        :host([compact]) .panel {
            padding: 0.5rem 1rem;
        }

        h2 {
            margin: 0 0 0.5rem;
            font-size: 1.5rem;
        }

        :host([compact]) h2 {
            font-size: 1.15rem;
        }

        .intro,
        .source,
        .position {
            color: var(--fact-panel-muted-text, #4b5563);
            margin: 0.25rem 0;
        }

        .fact {
            font-size: 1.2rem;
            margin: 0.75rem 0;
        }

        :host([compact]) .fact {
            font-size: 1rem;
            margin: 0.5rem 0;
        }

        /* Compact mode hides the extra details. */
        :host([compact]) .details {
            display: none;
        }

        a {
            color: var(--fact-panel-accent, #1d4ed8);
        }

        .controls {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.5rem 0.75rem;
            margin: 0.75rem 0 0.5rem;
        }

        label {
            font-weight: bold;
        }

        select,
        button {
            font: inherit;
            border-radius: 0.25rem;
            border: 2px solid var(--fact-panel-accent, #1d4ed8);
            padding: 0.4em 0.9em;
        }

        select {
            color: var(--fact-panel-text, #1f2933);
            background-color: var(--fact-panel-input-background, #ffffff);
        }

        button {
            color: var(--fact-panel-button-text, #ffffff);
            background-color: var(--fact-panel-accent, #1d4ed8);
            cursor: pointer;
        }

        button.secondary {
            color: var(--fact-panel-accent, #1d4ed8);
            background-color: transparent;
        }

        button:hover {
            text-decoration: underline;
        }

        /* Previous/Next are truly disabled at either end of the list. */
        button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            text-decoration: none;
        }

        /* aria-disabled keeps the button focusable while a request is
           pending, so keyboard focus is not lost. */
        button[aria-disabled="true"] {
            opacity: 0.6;
            cursor: progress;
        }

        a:focus-visible,
        select:focus-visible,
        button:focus-visible {
            outline: 3px solid var(--fact-panel-focus, #1d4ed8);
            outline-offset: 3px;
        }

        .status {
            margin: 0.5rem 0 0;
            padding-left: 0.5rem;
            border-left: 4px solid transparent;
        }

        .status[data-state="loading"] {
            border-left-color: var(--fact-panel-accent, #1d4ed8);
        }

        .status[data-state="success"] {
            border-left-color: var(--fact-panel-success, #15803d);
        }

        .status[data-state="error"] {
            color: var(--fact-panel-error, #b91c1c);
            border-left-color: var(--fact-panel-error, #b91c1c);
            font-weight: bold;
        }
    `;

    class FactPanel extends HTMLElement {
        static get observedAttributes() {
            return ["compact"];
        }

        constructor() {
            super();
            this.attachShadow({ mode: "open" });
            this.facts = SAMPLE_FACTS.slice();
            this.currentIndex = 0;
            this.isLoading = false;
            this.hasRendered = false;
        }

        connectedCallback() {
            if (!this.hasRendered) {
                this.render();
                this.hasRendered = true;
            }
            this.showFact(this.currentIndex);
            this.setStatus("Showing a sample fact. Choose a fact type and press “Get a fact”.", "idle");
            this.updateMode();
        }

        attributeChangedCallback(name, oldValue, newValue) {
            if (name === "compact" && this.hasRendered) {
                this.updateMode();
            }
        }

        // Build the whole interface with DOM methods.
        render() {
            const style = document.createElement("style");
            style.textContent = STYLES;

            const panel = document.createElement("section");
            panel.className = "panel";
            panel.setAttribute("aria-labelledby", "fact-heading");

            const heading = document.createElement("h2");
            heading.id = "fact-heading";
            heading.textContent = this.getAttribute("heading") || "Useless Fact Finder";

            this.introEl = document.createElement("p");
            this.introEl.className = "intro details";
            this.introEl.textContent = "Trivia I can't stop telling people. Pull a random fact or today's fact from the Useless Facts API.";

            this.factEl = document.createElement("p");
            this.factEl.className = "fact";

            this.sourceEl = document.createElement("p");
            this.sourceEl.className = "source details";

            this.positionEl = document.createElement("p");
            this.positionEl.className = "position";

            // Request controls.
            const requestControls = document.createElement("div");
            requestControls.className = "controls";

            const selectId = "fact-type";
            const label = document.createElement("label");
            label.htmlFor = selectId;
            label.textContent = "Fact type";

            this.typeSelect = document.createElement("select");
            this.typeSelect.id = selectId;
            const options = [
                { value: "random", text: "Random fact" },
                { value: "today", text: "Today's fact" }
            ];
            for (const option of options) {
                const optionEl = document.createElement("option");
                optionEl.value = option.value;
                optionEl.textContent = option.text;
                this.typeSelect.appendChild(optionEl);
            }

            this.fetchButton = document.createElement("button");
            this.fetchButton.type = "button";
            this.fetchButton.textContent = "Get a fact";
            this.fetchButton.addEventListener("click", () => this.loadFact());

            requestControls.append(label, this.typeSelect, this.fetchButton);

            // Navigation controls for facts already loaded.
            const navControls = document.createElement("div");
            navControls.className = "controls";

            this.prevButton = document.createElement("button");
            this.prevButton.type = "button";
            this.prevButton.className = "secondary";
            this.prevButton.textContent = "Previous fact";
            this.prevButton.addEventListener("click", () => this.move(-1));

            this.nextButton = document.createElement("button");
            this.nextButton.type = "button";
            this.nextButton.className = "secondary";
            this.nextButton.textContent = "Next fact";
            this.nextButton.addEventListener("click", () => this.move(1));

            navControls.append(this.prevButton, this.nextButton);

            // Status area announced by assistive technology.
            this.statusEl = document.createElement("p");
            this.statusEl.className = "status";
            this.statusEl.setAttribute("role", "status");

            panel.append(
                heading,
                this.introEl,
                this.factEl,
                this.sourceEl,
                this.positionEl,
                navControls,
                requestControls,
                this.statusEl
            );

            this.shadowRoot.append(style, panel);
        }

        // Show the fact at the given index, plus its source and position.
        showFact(index) {
            const fact = this.facts[index];
            this.currentIndex = index;
            this.factEl.textContent = fact.text;

            this.sourceEl.replaceChildren();
            if (fact.sourceUrl) {
                this.sourceEl.append("Source: ");
                const link = document.createElement("a");
                link.href = fact.sourceUrl;
                link.textContent = fact.source || fact.sourceUrl;
                this.sourceEl.appendChild(link);
            } else {
                this.sourceEl.textContent = "Source: " + (fact.source || "unknown");
            }

            this.positionEl.textContent = `Fact ${index + 1} of ${this.facts.length}`;
            this.prevButton.disabled = index === 0;
            this.nextButton.disabled = index === this.facts.length - 1;
        }

        move(step) {
            const nextIndex = this.currentIndex + step;
            if (nextIndex < 0 || nextIndex >= this.facts.length) {
                return;
            }
            this.showFact(nextIndex);
            // Keep focus on a usable button when we reach either end.
            const shadowFocus = this.shadowRoot.activeElement;
            if (shadowFocus && shadowFocus.disabled) {
                (step < 0 ? this.nextButton : this.prevButton).focus();
            }
            this.setStatus(`Showing fact ${nextIndex + 1} of ${this.facts.length}.`, "idle");
        }

        setStatus(message, state) {
            this.statusEl.textContent = message;
            this.statusEl.dataset.state = state;
        }

        setLoading(isLoading) {
            this.isLoading = isLoading;
            this.fetchButton.setAttribute("aria-disabled", String(isLoading));
            this.typeSelect.disabled = isLoading;
        }

        // Part 2: request a fact from the API and update the DOM.
        async loadFact() {
            if (this.isLoading) {
                return;
            }

            const type = this.typeSelect.value === "today" ? "today" : "random";
            const label = type === "today" ? "today's fact" : "a random fact";

            this.setLoading(true);
            this.setStatus(`Loading ${label}…`, "loading");

            try {
                const options = { headers: { Accept: "application/json" } };
                if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
                    options.signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
                }

                const response = await fetch(API_BASE + type, options);
                if (!response.ok) {
                    throw new Error(`HTTP status ${response.status}`);
                }

                const data = await response.json();
                const fact = this.parseFact(data);

                // Today's fact is the same all day, so don't add it twice.
                const existingIndex = this.facts.findIndex((item) => item.id === fact.id);
                if (existingIndex !== -1) {
                    this.showFact(existingIndex);
                    this.setStatus(`That fact was already loaded. Showing fact ${existingIndex + 1} of ${this.facts.length}.`, "success");
                } else {
                    this.facts.push(fact);
                    this.showFact(this.facts.length - 1);
                    this.setStatus(`Loaded ${label}. Showing fact ${this.facts.length} of ${this.facts.length}.`, "success");
                }
                this.fetchButton.textContent = "Get a fact";
            } catch (error) {
                console.error("Could not load a fact.", error);
                const reason = error && error.name === "TimeoutError"
                    ? "The request took too long."
                    : "The fact service could not be reached or sent an unexpected reply.";
                this.setStatus(`Error: ${reason} The fact shown is unchanged. Press “Try again” to retry.`, "error");
                this.fetchButton.textContent = "Try again";
            } finally {
                this.setLoading(false);
            }
        }

        // Check the fields we use and return a clean fact object.
        parseFact(data) {
            if (typeof data?.text !== "string" || data.text.trim() === "") {
                throw new Error("Expected a text field in the response.");
            }
            if (typeof data.id !== "string" || data.id === "") {
                throw new Error("Expected an id field in the response.");
            }

            const source = typeof data.source === "string" && data.source.trim() !== ""
                ? data.source.trim()
                : "Useless Facts API";

            return {
                id: data.id,
                text: data.text.trim(),
                source: source,
                sourceUrl: FactPanel.safeUrl(data.source_url)
            };
        }

        // Only allow http(s) links, so a bad value can't become a
        // javascript: link.
        static safeUrl(value) {
            if (typeof value !== "string") {
                return null;
            }
            try {
                const url = new URL(value);
                return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
            } catch (error) {
                return null;
            }
        }

        // Respond to the observed compact attribute.
        updateMode() {
            const compact = this.hasAttribute("compact");
            this.dataset.mode = compact ? "compact" : "expanded";
        }
    }

    customElements.define("fact-panel", FactPanel);
})();

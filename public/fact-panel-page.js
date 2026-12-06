/* Ethan Fang - Homework 5, Parts 1 and 3
   The page button outside <fact-panel> that toggles its "compact"
   attribute, and the saved compact/expanded preference. */

(function () {
    const STORAGE_KEY = "hw5-fact-panel-mode";
    const MODES = ["compact", "expanded"];
    const DEFAULT_MODE = "expanded";

    function readSavedMode() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return MODES.includes(saved) ? saved : DEFAULT_MODE;
        } catch (error) {
            console.warn("The fact panel preference could not be read.", error);
            return DEFAULT_MODE;
        }
    }

    function saveMode(mode) {
        try {
            localStorage.setItem(STORAGE_KEY, mode);
        } catch (error) {
            console.warn("The fact panel preference could not be saved.", error);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        const panel = document.querySelector("fact-panel");
        const toggle = document.querySelector("#fact-mode-toggle");
        if (!panel || !toggle) {
            return;
        }

        // One path for both the restored choice and the button: set or
        // remove the observed attribute, then match the button label.
        function applyMode(mode) {
            panel.toggleAttribute("compact", mode === "compact");
            const isCompact = panel.hasAttribute("compact");
            // The label says what pressing it will do, like the theme button.
            toggle.textContent = isCompact ? "Switch to expanded view" : "Switch to compact view";
        }

        applyMode(readSavedMode());
        toggle.hidden = false;   // Only shown once it can actually work.

        toggle.addEventListener("click", function () {
            const nextMode = panel.hasAttribute("compact") ? "expanded" : "compact";
            applyMode(nextMode);   // Takes effect even if saving fails.
            saveMode(nextMode);
        });
    });
})();

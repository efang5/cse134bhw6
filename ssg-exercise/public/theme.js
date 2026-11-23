/* Ethan Fang - Homework 4, Part 4
   Light/dark theme switch with a saved preference.
   Loaded in <head> (not deferred) so a saved theme is applied before the page
   is drawn, which avoids a flash of the wrong theme. The site defaults to the
   light theme; it does not assume the operating system's preference. */

(function () {
    const STORAGE_KEY = "theme";

    function readSavedTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            console.warn("The saved theme could not be read.", error);
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            console.warn("The theme preference could not be saved.", error);
        }
    }

    function applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
    }

    let currentTheme = readSavedTheme() === "dark" ? "dark" : "light";
    applyTheme(currentTheme);

    document.addEventListener("DOMContentLoaded", function () {
        const toggle = document.querySelector("#theme-toggle");
        if (!toggle) {
            return;
        }

        // The button text says what pressing it will do.
        function updateLabel() {
            toggle.textContent = currentTheme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme";
        }

        updateLabel();
        toggle.hidden = false;   // Only shown once it can actually work.

        toggle.addEventListener("click", function () {
            const nextTheme = currentTheme === "dark" ? "light" : "dark";

            function switchTheme() {
                currentTheme = nextTheme;
                applyTheme(nextTheme);
                updateLabel();
            }

            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            // Use a view transition where supported; otherwise just switch.
            if (document.startViewTransition && !reduceMotion) {
                document.startViewTransition(switchTheme);
            } else {
                switchTheme();
            }

            // The theme is already applied above, even if saving fails.
            saveTheme(nextTheme);
        });
    });
})();

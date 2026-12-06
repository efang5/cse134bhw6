/* Ethan Fang - Homework 6, Part 3
   The "Changes to show" menu outside <repo-activity>. It sets the component's
   observed "count" attribute and saves the choice in localStorage, so the
   same number is shown after a reload or on another project page. */

(function () {
    const STORAGE_KEY = "repo-activity-count";
    const CHOICES = ["3", "5", "10"];
    const DEFAULT_CHOICE = "5";

    function readSavedCount() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return CHOICES.includes(saved) ? saved : DEFAULT_CHOICE;
        } catch (error) {
            console.warn("The saved number of changes could not be read.", error);
            return DEFAULT_CHOICE;
        }
    }

    function saveCount(count) {
        try {
            localStorage.setItem(STORAGE_KEY, count);
        } catch (error) {
            console.warn("The number of changes could not be saved.", error);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        const widget = document.querySelector("repo-activity");
        const controls = document.querySelector("#repo-activity-controls");
        const select = document.querySelector("#repo-activity-count");
        if (!widget || !controls || !select) {
            return;
        }

        // One path for the restored choice and for the menu.
        function applyCount(count) {
            select.value = count;
            widget.setAttribute("count", count);
        }

        applyCount(readSavedCount());
        controls.hidden = false;   // Only shown once it can actually work.

        select.addEventListener("change", function () {
            const count = CHOICES.includes(select.value) ? select.value : DEFAULT_CHOICE;
            applyCount(count);     // Takes effect even if saving fails.
            saveCount(count);
        });
    });
})();

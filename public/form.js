/* Ethan Fang - Homework 4, Part 3
   Enhances the contact form on the /form-with-js/ page. The form still validates and
   submits with plain HTML if this script never runs. */

// Validation errors from failed submission attempts. Each entry names the field
// and the problem, never what the user typed.
const form_errors = [];

const form = document.querySelector("#contact-form");
const fields = [
    document.querySelector("#name"),
    document.querySelector("#email"),
    document.querySelector("#comments")
];
const comments = document.querySelector("#comments");

const errorArea = document.querySelector("#error-area");
const errorList = document.querySelector("#error-list");
const noErrors = document.querySelector("#no-errors");
const infoArea = document.querySelector("#info-area");
const charCount = document.querySelector("#char-count");
const charWarning = document.querySelector("#char-warning");

const fieldLabels = {
    name: "Name",
    email: "Email",
    comments: "Comments"
};

// Show the remaining-characters warning once this many characters (or fewer) are left.
const WARNING_THRESHOLD = 100;

// Fields the user has edited and then left. Errors appear for these right away.
const touchedFields = new Set();
let submitAttempted = false;

// Tracks one submission attempt so each invalid field is recorded only once per attempt.
let attemptNumber = 0;
let attemptOpen = false;
let fieldsRecordedThisAttempt = new Set();

/* ---------- Validation messages ---------- */

// Works out a specific message from the field's validity state.
function messageFor(field) {
    const validity = field.validity;
    const label = fieldLabels[field.name];

    if (validity.valueMissing) {
        if (field.name === "email") {
            return "Enter your email address so I can reply, for example name@example.com.";
        }
        return `Enter your ${label.toLowerCase()}. This field is required.`;
    }
    if (validity.typeMismatch) {
        return "Enter a complete email address with an @ and a domain, for example name@example.com.";
    }
    if (validity.tooShort) {
        return `Add more detail: use at least ${field.minLength} characters.`;
    }
    if (validity.tooLong) {
        return `Shorten this to ${field.maxLength} characters or fewer.`;
    }
    return "";
}

// Names the kind of problem for the error history (for example "valueMissing").
function errorTypeFor(field) {
    const validity = field.validity;
    if (validity.valueMissing) return "valueMissing";
    if (validity.typeMismatch) return "typeMismatch";
    if (validity.tooShort) return "tooShort";
    if (validity.tooLong) return "tooLong";
    return "invalid";
}

// Rechecks a field. Clears the old custom message first so a corrected value
// is not blocked by a stale error, then sets the new message (or none).
function updateValidity(field) {
    field.setCustomValidity("");
    const message = messageFor(field);
    field.setCustomValidity(message);
    return message;
}

/* ---------- Error area ---------- */

let lastErrorSignature = "";

function shouldShowError(field) {
    return submitAttempted || touchedFields.has(field);
}

// Rebuilds the error list from the current state of each field. Only touches
// the page when the list actually changes, so screen readers are not
// re-announcing the same text on every keystroke.
function renderErrors() {
    const errors = [];
    for (const field of fields) {
        const message = field.validationMessage;
        if (message && shouldShowError(field)) {
            errors.push({ field, message });
        }
    }

    const signature = errors.map((e) => `${e.field.name}:${e.message}`).join("|");
    if (signature === lastErrorSignature) {
        return;
    }
    lastErrorSignature = signature;

    errorList.replaceChildren();
    for (const error of errors) {
        const item = document.createElement("li");
        item.id = `${error.field.id}-error`;

        const name = document.createElement("strong");
        name.textContent = `${fieldLabels[error.field.name]}: `;
        item.append(name, error.message);
        errorList.append(item);
    }

    noErrors.hidden = errors.length > 0;
    errorList.hidden = errors.length === 0;

    // Point each field's aria-describedby at its own error, if it has one.
    for (const field of fields) {
        const base = field.dataset.baseDescribedby;
        const hasError = errors.some((e) => e.field === field);
        const ids = hasError ? `${base} ${field.id}-error` : base;
        field.setAttribute("aria-describedby", ids);
    }
}

/* ---------- Character count ---------- */

let lastCountState = "";

function updateCharacterCount() {
    const limit = comments.maxLength;
    const remaining = limit - comments.value.length;

    charCount.textContent = `${remaining} of ${limit} characters remaining.`;

    let state = "normal";
    if (remaining <= 0) {
        state = "limit";
    } else if (remaining <= WARNING_THRESHOLD) {
        state = "warning";
    }

    // Only change the warning text when the state changes, so it is announced once.
    if (state !== lastCountState) {
        lastCountState = state;
        infoArea.classList.toggle("is-warning", state === "warning");
        infoArea.classList.toggle("is-limit", state === "limit");

        if (state === "limit") {
            charWarning.textContent = `Limit reached: you have used all ${limit} characters.`;
        } else if (state === "warning") {
            charWarning.textContent = `Warning: you are close to the ${limit}-character limit.`;
        } else {
            charWarning.textContent = "";
        }
    }
}

/* ---------- Error history ---------- */

// Native validation fires an "invalid" event on every invalid control when a
// submission is blocked, and the form's "submit" event never fires. This
// script never calls checkValidity() or reportValidity(), so every invalid
// event here comes from a submission attempt (button click or Enter key).
function recordInvalid(event) {
    const field = event.target;

    if (!attemptOpen) {
        attemptOpen = true;
        attemptNumber += 1;
        fieldsRecordedThisAttempt = new Set();
        // All invalid events for one attempt fire together, so the attempt
        // ends once the current task finishes.
        setTimeout(() => {
            attemptOpen = false;
        }, 0);
    }

    // Make sure the browser shows the specific message for this field.
    updateValidity(field);

    if (!fieldsRecordedThisAttempt.has(field.name)) {
        fieldsRecordedThisAttempt.add(field.name);
        form_errors.push({
            attempt: attemptNumber,
            field: field.name,
            error: errorTypeFor(field),
            message: field.validationMessage,
            time: new Date().toISOString()
        });
    }

    submitAttempted = true;
    renderErrors();
}

/* ---------- Setup ---------- */

for (const field of fields) {
    field.dataset.baseDescribedby = field.getAttribute("aria-describedby") || "";
    updateValidity(field);

    field.addEventListener("input", function () {
        field.dataset.edited = "true";
        updateValidity(field);
        renderErrors();
    });

    field.addEventListener("blur", function () {
        if (field.dataset.edited === "true") {
            touchedFields.add(field);
            updateValidity(field);
            renderErrors();
        }
    });

    field.addEventListener("invalid", recordInvalid);
}

comments.addEventListener("input", updateCharacterCount);
comments.setAttribute(
    "aria-describedby",
    `${comments.getAttribute("aria-describedby")} char-count`
);
comments.dataset.baseDescribedby = comments.getAttribute("aria-describedby");

// The submit event only fires when every field is valid. Right before the
// form is sent, store the error history in a hidden field.
form.addEventListener("submit", function () {
    let historyField = form.querySelector('input[name="form-errors"]');
    if (!historyField) {
        historyField = document.createElement("input");
        historyField.type = "hidden";
        historyField.name = "form-errors";
        form.append(historyField);
    }
    historyField.value = JSON.stringify(form_errors);
});

// The script is running, so show the areas that depend on it.
errorList.hidden = true;
errorArea.hidden = false;
infoArea.hidden = false;
updateCharacterCount();

// Client-side validation for the sign-up form (Phase 2 rules, kept).
// HTML5 attributes cover required, length, pattern and type.
// This file covers what attributes cannot: comparing two fields and
// asking the server whether a username or email is already used.
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("signup-form");
    if (!form) return;

    const username = form.querySelector("#id_username");
    const email = form.querySelector("#id_email");
    const password1 = form.querySelector("#id_password1");
    const password2 = form.querySelector("#id_password2");
    const role = form.querySelector("#id_role");

    const latestRequest = {};

    function debounce(fn, delay) {
        let timer;
        return function () {
            clearTimeout(timer);
            timer = setTimeout(fn, delay);
        };
    }

    // Show the browser's message for a field under that field
    function showMessage(field) {
        const box = form.querySelector('[data-error-for="' + field.id + '"]');
        if (box) box.textContent = field.validationMessage;
    }

    // Ask the server if a value is already used (the answer is only yes or no)
    function checkTaken(field, url, param, message) {
        field.setCustomValidity("");
        const value = field.value.trim();

        // Let the HTML5 checks speak first; ask the server only for a valid value
        if (value === "" || !field.checkValidity()) {
            showMessage(field);
            return;
        }

        const requestId = (latestRequest[field.id] || 0) + 1;
        latestRequest[field.id] = requestId;

        fetch(url + "?" + param + "=" + encodeURIComponent(value), {
            headers: { "Accept": "application/json" }
        })
            .then(function (response) { return response.json(); })
            .then(function (data) {
                if (latestRequest[field.id] !== requestId) return; // old answer
                field.setCustomValidity(data.taken ? message : "");
                showMessage(field);
            })
            .catch(function () {
                // The server checks again on submit, so a failed request is not an error here
            });
    }

    function checkUsername() {
        checkTaken(username, form.dataset.checkUsernameUrl, "username",
            "This username is already taken.");
    }

    function checkEmail() {
        checkTaken(email, form.dataset.checkEmailUrl, "email",
            "An account with this email already exists.");
    }

    function checkConfirmPassword() {
        const differs = password2.value !== "" && password1.value !== password2.value;
        password2.setCustomValidity(differs ? "Passwords do not match." : "");
        showMessage(password2);
    }

    const checkUsernameLater = debounce(checkUsername, 350);
    const checkEmailLater = debounce(checkEmail, 350);

    username.addEventListener("input", checkUsernameLater);
    username.addEventListener("change", checkUsername);

    email.addEventListener("input", checkEmailLater);
    email.addEventListener("change", checkEmail);

    password1.addEventListener("input", function () {
        showMessage(password1);
        checkConfirmPassword();
    });
    password1.addEventListener("change", checkConfirmPassword);

    password2.addEventListener("input", checkConfirmPassword);
    password2.addEventListener("change", checkConfirmPassword);

    role.addEventListener("change", function () { showMessage(role); });

    // Last check before the browser decides whether the form can be sent
    form.addEventListener("submit", function () {
        checkConfirmPassword();
    });
});

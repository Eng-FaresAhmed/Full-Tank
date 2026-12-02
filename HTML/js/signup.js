document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("signup-form");
    if (!form) return;

    const username = document.getElementById("username");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirm-password");
    const role = document.getElementById("role");
    const message = document.getElementById("signup-message");

    function checkConfirmPassword() {
        if (!FullTankValidation.passwordsMatch(password.value, confirmPassword.value)) {
            confirmPassword.setCustomValidity("Passwords do not match.");
        } else {
            confirmPassword.setCustomValidity("");
        }
    }

    function checkUniqueFields() {
        const usernameAvailable = FullTankValidation.isUsernameAvailable(username.value);
        const emailAvailable = FullTankValidation.isEmailAvailable(email.value);

        username.setCustomValidity(usernameAvailable ? "" : "This username is already taken.");
        email.setCustomValidity(emailAvailable ? "" : "This email is already registered.");
    }

    [username, email].forEach(field => {
        field.addEventListener("input", checkUniqueFields);
        field.addEventListener("change", checkUniqueFields);
    });
    password.addEventListener("input", checkConfirmPassword);
    password.addEventListener("change", checkConfirmPassword);
    confirmPassword.addEventListener("input", checkConfirmPassword);
    confirmPassword.addEventListener("change", checkConfirmPassword);

    form.addEventListener("submit", event => {
        event.preventDefault();
        message.textContent = "";
        checkUniqueFields();
        checkConfirmPassword();

        // Trim text before saving; reject fields made only of spaces.
        if (!username.value.trim() || !email.value.trim()) {
            if (!username.value.trim()) username.setCustomValidity("Username cannot be empty.");
            if (!email.value.trim()) email.setCustomValidity("Email cannot be empty.");
        }
        if (!form.reportValidity()) return;

        const result = FullTankAuth.signup({
            username: username.value.trim(),
            email: email.value.trim(),
            password: password.value,
            role: role.value
        });

        if (!result.ok) {
            message.textContent = result.errors.username || result.errors.email || result.errors.form || "Could not create your account.";
            return;
        }

        message.textContent = "Account created successfully. Redirecting to login...";
        form.reset();
        window.setTimeout(() => {
            window.location.href = "login.html";
        }, 900);
    });
});

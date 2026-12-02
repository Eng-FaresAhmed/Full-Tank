document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    const message = document.getElementById("login-message");
    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();
        message.textContent = "";

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const result = FullTankAuth.login({ email, password });

        if (!result.ok) {
            message.textContent = result.errors.form || "Could not log in.";
            return;
        }

        // The session is saved before returning to the homepage.
        window.location.href = "index.html";
    });
});

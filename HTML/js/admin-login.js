/* Admin login page: checks the credentials and opens the admin area. */
console.log("admin-login.js loaded");
const form = document.getElementById("adminLoginForm");
const message = document.getElementById("adminLoginMessage");

form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const result = FullTankAuth.login({
        email: document.getElementById("adminEmail").value,
        password: document.getElementById("adminPassword").value
    });

    if (!result.ok) {
        message.textContent = result.errors.form;
        return;
    }

    // Only administrators can use this page.
    if (result.user.role !== "admin") {
        FullTankAuth.logout(null);
        message.textContent = "This account is not an administrator.";
        return;
    }

    window.location.href = FullTankAuth.getHomePage("admin");
});
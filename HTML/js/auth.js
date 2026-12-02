/* Authentication helpers shared by the website. */
const FullTankAuth = (() => {
    function signup({ username, email, password, role }) {
        const cleanUsername = String(username || "").trim();
        const cleanEmail = String(email || "").trim().toLowerCase();

        if (!cleanUsername || !cleanEmail || !password || !role) {
            return { ok: false, errors: { form: "Please complete all fields." } };
        }
        const newUser = FullTankStorage.insert("users", {
            username: cleanUsername,
            email: cleanEmail,
            password: password,
            role: role
        });
        return { ok: true, user: newUser };
    }

    function login({ email, username, password }) {
        const loginValue = String(email || username || "").trim().toLowerCase();
        if (!loginValue || !password) {
            return { ok: false, errors: { form: "Please enter your email and password." } };
        }

        const matched = FullTankStorage.getUsers().find(user => {
            const savedEmail = String(user.email || "").trim().toLowerCase();
            const savedUsername = String(user.username || user.name || "").trim().toLowerCase();
            return (savedEmail === loginValue || savedUsername === loginValue) && user.password === password;
        });

        if (!matched) {
            return { ok: false, errors: { form: "Invalid email/username or password." } };
        }

        FullTankStorage.setCurrentUser(matched);
        return { ok: true, user: FullTankStorage.getCurrentUser() };
    }

    function logout(redirectTo = "login.html") {
        FullTankStorage.setCurrentUser(null);
        if (redirectTo) window.location.href = redirectTo;
    }

    function requireAuth(redirectTo = "login.html") {
        const user = FullTankStorage.getCurrentUser();
        if (!user) {
            window.location.href = redirectTo;
            return null;
        }
        return user;
    }

    function requireRole(role, redirectTo = "index.html") {
        const user = requireAuth();
        if (!user) return null;
        if (user.role !== role) {
            window.location.href = redirectTo;
            return null;
        }
        return user;
    }

    function getHomePage(role) {
        return role === "admin" ? "admin-recipes.html" : "recipes.html";
    }

    return { signup, login, logout, requireAuth, requireRole, getHomePage };
})();

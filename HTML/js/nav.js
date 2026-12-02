document.addEventListener("DOMContentLoaded", () => {
    const user = FullTankStorage.getCurrentUser();
    const navList = document.getElementById("main-nav-links") || document.querySelector(".nav-links");
    const navButtons = document.getElementById("nav-buttons") || document.querySelector(".nav-buttons");

    if (navList && user) {
        const links = [
            { text: "Home", href: "index.html" },
            { text: "Recipes", href: "recipes.html" },
            { text: "Categories", href: "index.html#categories" },
            { text: "About", href: "index.html#about" },
            { text: "Contact", href: "index.html#contact" }
        ];
        if (user.role === "user") {
            links.push({ text: "My Profile", href: "user-profile.html" });
            links.push({ text: "My Favorites", href: "favorites.html" });
        }
        if (user.role === "admin") links.push({ text: "Manage Recipes", href: "admin-recipes.html" });

        navList.replaceChildren();
        links.forEach(item => {
            const li = document.createElement("li");
            const link = document.createElement("a");
            link.href = item.href;
            link.textContent = item.text;
            li.appendChild(link);
            navList.appendChild(li);
        });
    }

    if (navButtons) {
        navButtons.replaceChildren();
        if (user) {
            const label = document.createElement("span");
            label.className = "nav-user-name";
            label.textContent = user.username || user.email;
            navButtons.appendChild(label);

            const logout = document.createElement("a");
            logout.href = "login.html";
            logout.className = "login-btn";
            logout.textContent = "Logout";
            logout.addEventListener("click", event => {
                event.preventDefault();
                FullTankAuth.logout("login.html");
            });
            navButtons.appendChild(logout);
        } else {
            const login = document.createElement("a");
            login.href = "login.html";
            login.className = "login-btn";
            login.textContent = "Login";
            const signup = document.createElement("a");
            signup.href = "signup.html";
            signup.className = "signup-btn";
            signup.textContent = "Sign Up";
            navButtons.append(login, signup);
        }
    }
});

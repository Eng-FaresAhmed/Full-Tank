/* My Profile page: profile details, password change and favorites count.
   Uses FullTankStorage (storage.js) and FullTankAuth (auth.js). */
   
(function () {
  "use strict";

  const clean = (value) => String(value ?? "").trim();
  const byId = (id) => document.getElementById(id);
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const bannerTimers = {};

  // ---------- UI helpers ----------
  function setVisible(el, visible) {
    el.classList.toggle("is-visible", visible);
    el.style.display = visible ? "block" : "none";
  }

  function flashBanner(id) {
    const el = byId(id);
    if (!el) return;
    clearTimeout(bannerTimers[id]);
    setVisible(el, true);
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    bannerTimers[id] = setTimeout(() => setVisible(el, false), 4000);
  }

  function showFormMessage(form, text) {
    let box = form.querySelector(".form-feedback");
    if (!box) {
      box = document.createElement("div");
      box.className = "form-feedback";
      box.setAttribute("role", "alert");
      box.style.cssText =
        "display:none;margin:12px 0;padding:10px 14px;border-radius:8px;" +
        "background:#fef3f2;color:#b42318;border:1px solid #fda29b;font-size:14px;";
      const actions = form.querySelector(".form-actions");
      form.insertBefore(box, actions && actions.parentNode === form ? actions : null);
    }
    box.textContent = text;
    box.style.display = text ? "block" : "none";
  }

  // ---------- Current user ----------
  function getUser() {
    const session = FullTankAuth.requireAuth();
    if (!session) return null;

    const user = FullTankStorage.getById("users", session.id);
    if (!user) {
      FullTankAuth.logout();
      return null;
    }
    return user;
  }

  // ---------- Rendering ----------
  function fillForm(user) {
    byId("full-name").value = user.fullName || user.username || "";
    byId("username").value = user.username || "";
    byId("email").value = user.email || "";
    byId("bio").value = user.bio || "";

    if (user.preferredCourse !== undefined) {
      byId("preferred-course").value = user.preferredCourse;
    }
    if (user.emailUpdates !== undefined) {
      byId("email-updates").checked = Boolean(user.emailUpdates);
    }
  }

  function renderSummary(user) {
    const displayName = clean(user.fullName) || clean(user.username) || "User";

    const avatar = document.querySelector(".profile-summary .avatar");
    const name = document.querySelector(".profile-summary h2");
    const email = document.querySelector(".profile-summary .summary-email");

    if (avatar) avatar.textContent = displayName.charAt(0).toUpperCase();
    if (name) name.textContent = displayName;
    if (email) email.textContent = user.email || "";
  }

  function renderFavoritesCount(user) {
    const stat = document.querySelector(".profile-summary .stat-number");
    if (!stat) return;

    // Count only favorites whose recipe still exists.
    const existingIds = new Set(FullTankStorage.getRecipes().map((r) => String(r.id)));
    const count = FullTankStorage.getFavorites(user.id).filter((id) =>
      existingIds.has(String(id))
    ).length;

    stat.textContent = count;
  }

  // ---------- Save profile ----------
  function saveProfile(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const user = getUser();
    if (!user) return;

    const fullName = clean(byId("full-name").value);
    const username = clean(byId("username").value);
    const email = clean(byId("email").value).toLowerCase();

    if (!fullName || !username || !email) {
      return showFormMessage(form, "Please fill in your name, username and email.");
    }
    if (!EMAIL_PATTERN.test(email)) {
      return showFormMessage(form, "Please enter a valid email address.");
    }

    const others = FullTankStorage.getUsers().filter((u) => String(u.id) !== String(user.id));
    if (others.some((u) => clean(u.username).toLowerCase() === username.toLowerCase())) {
      return showFormMessage(form, "This username is already taken.");
    }
    if (others.some((u) => clean(u.email).toLowerCase() === email)) {
      return showFormMessage(form, "This email is already used by another account.");
    }

    const updated = FullTankStorage.update("users", user.id, {
      fullName,
      username,
      email,
      bio: clean(byId("bio").value),
      preferredCourse: byId("preferred-course").value,
      emailUpdates: byId("email-updates").checked,
      updatedAt: new Date().toISOString()
    });

    FullTankStorage.setCurrentUser(updated);
    showFormMessage(form, "");
    renderSummary(updated);
    flashBanner("profile-saved");

    const card = document.querySelector(".profile-summary");
    if (card) {
      card.classList.add("profile-updated-flash");
      setTimeout(() => card.classList.remove("profile-updated-flash"), 800);
    }

    document.dispatchEvent(
      new CustomEvent("fulltank:profile-saved", { detail: { user: updated } })
    );
  }

  // ---------- Change password ----------
  function bindPasswordForm() {
    const form = byId("password-form");
    if (!form) return;

    const currentInput = byId("current-password");
    const newInput = byId("new-password");
    const confirmInput = byId("confirm-password");

    // Live check: the browser shows the message when the user clicks Update Password.
    function checkMatch() {
      const mismatch = confirmInput.value !== "" && confirmInput.value !== newInput.value;
      confirmInput.setCustomValidity(mismatch ? "Passwords do not match." : "");
    }
    newInput.addEventListener("input", checkMatch);
    confirmInput.addEventListener("input", checkMatch);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const user = getUser();
      if (!user) return;

      const current = currentInput.value;
      const next = newInput.value;
      const confirm = confirmInput.value;

      if (user.password !== current) {
        return showFormMessage(form, "Your current password is incorrect.");
      }
      if (next.length < 8) {
        return showFormMessage(form, "New password must be at least 8 characters.");
      }
      if (next !== confirm) {
        return showFormMessage(form, "New password and confirmation do not match.");
      }
      if (next === current) {
        return showFormMessage(form, "New password must be different from the current one.");
      }

      FullTankStorage.update("users", user.id, {
        password: next,
        updatedAt: new Date().toISOString()
      });

      form.reset();
      confirmInput.setCustomValidity("");
      showFormMessage(form, "");
      flashBanner("password-updated");
    });
  }

  // ---------- Init ----------
  document.addEventListener("DOMContentLoaded", () => {
    ["profile-saved", "password-updated"].forEach((id) => {
      const el = byId(id);
      if (el) setVisible(el, false);
    });

    const user = getUser();
    if (!user) return;

    fillForm(user);
    renderSummary(user);
    renderFavoritesCount(user);

    const profileForm = byId("profile-form");
    if (profileForm) profileForm.addEventListener("submit", saveProfile);
    bindPasswordForm();
  });

  // Refresh the favorites count when coming back to this page from another one.
  window.addEventListener("pageshow", () => {
    const session = FullTankStorage.getCurrentUser();
    if (session) renderFavoritesCount(session);
  });
})();
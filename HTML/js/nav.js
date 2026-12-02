document.addEventListener("DOMContentLoaded", () => {
  const user = FullTankStorage.getCurrentUser();
  const authLinks = document.querySelectorAll("[data-auth-only]");
  const guestLinks = document.querySelectorAll("[data-guest-only]");
  const userNameEls = document.querySelectorAll("[data-user-name]");
  const logoutBtns = document.querySelectorAll("[data-logout]");

  authLinks.forEach((el) => {
    el.style.display = user ? "" : "none";
  });

  guestLinks.forEach((el) => {
    el.style.display = user ? "none" : "";
  });

  userNameEls.forEach((el) => {
    if (user) el.textContent = user.name;
  });

  logoutBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      FullTankAuth.logout("./login.html");
    });
  });
});
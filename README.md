# Full-Tank

## Phase 2 – Person 1 work (Fares)

### Pages and features handled
- `HTML/index.html`: the home page keeps its Phase 1 layout and navigation, while featured recipe cards are rendered from shared storage.
- `HTML/signup.html`: registration form with username, email, password, confirm password, and the two project roles (User and Administrator).
- `HTML/js/signup.js`: checks matching passwords and case-insensitive username/email uniqueness. Text fields are trimmed before saving.
- `HTML/login.html` and `HTML/js/login.js`: authenticate using the registered email and password, save the session, and return to the homepage.
- `HTML/js/nav.js`: creates guest, user, or administrator navigation and handles logout.
- `HTML/js/index.js`: renders the latest four stored recipes on the home page using DOM methods and `textContent`.
- Shared support used by these pages: `storage.js`, `auth.js`, and `validation.js`.

### Storage keys used by the shared layer
- `recipeFinder_users`: user records (`id`, `username`, `email`, `password`, `role`).
- `recipeFinder_recipes`: recipe records.
- `recipeFinder_favorites`: favorite relations (`id`, `userId`, `recipeId`).
- `recipeFinder_<table>_nextId`: next numeric ID for each table.
- `recipeFinder_session` in `sessionStorage`: current session (`id`, `username`, `email`, `role`). The password is not stored in the session.

### Validation
HTML5 handles required fields, email type, username length and pattern, and password length and pattern. JavaScript handles password confirmation, case-insensitive username/email uniqueness, and whitespace-only text values.

### Assumptions added by Person 1
- The four original Phase 1 featured dishes are migrated into `recipeFinder_recipes` as starter records on the first visit, so their images and cards remain visible while being rendered from storage. If the recipe list is explicitly empty, the homepage displays its empty-state message. The home page displays the four most recently added recipes.
- The two account roles are `user` and `admin`.
- The login session lasts for the current browser tab because it is stored in `sessionStorage`.

### Password storage note
This Phase 2 prototype uses browser storage only. `localStorage` is not safe for real credentials because anyone with access to the browser's developer tools can read its contents. A production system must store and verify passwords securely on a server. Phase 3 is expected to replace this temporary browser storage with a real database and server-side authentication.

> Note: Other team members' pages and scripts still need to be integrated and tested against the shared storage/authentication functions.

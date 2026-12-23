# Full Tank — Recipe Finder

**Course:** IS231 Web Technology
**Project:** Project 1 — Recipe Finder

<img width="843" height="1169" alt="image" src="https://github.com/user-attachments/assets/ab2751e0-da78-413c-80fb-35bec3401466" />



Full Tank is a recipe website built with Django and SQLite. Visitors can
browse the home page, registered users can search recipes and save favorites,
and administrators can manage the recipe catalog. All data is stored in the
database and accessed through the Django ORM.

## Team

| Name | Student ID | Role |
| --- | --- | --- |
| Mohamed Saber | 20240503 | Person 1 — Django base, models, Proccesing |
| Fares Ahmed   | 20240408 | Person 2 — home page ,Accounts  authentication |
| Demiana Nabil | 20242117 | Person 3 — User pages |
| Ayat Ali      | 20242060 | Person 4 — Admin pages |


## Project History

The project was built over three phases by the same team.

### Phase 1 — Structure and design

The site's pages were designed and built with HTML and CSS: home, sign up,
login, recipe browsing, recipe details, favorites, admin recipe list, and the
add/edit recipe form, in addition to extra pages such as the user profile.
This phase set the layout, colors, navigation bar, and the look of every page.

### Phase 2 — Client-side behavior

JavaScript was added to make the static pages work in the browser: form
validation, sign up and login, recipe search and filtering, favorites, and
admin add/edit/delete. Accounts, recipes, and favorites were stored in the
browser with `localStorage`, so the data lived on each visitor's device and
there was no server or shared database.

### Phase 3 — Django backend (this version)

The Phase 1 design and Phase 2 behavior were kept, but everything behind them
was rebuilt on the server:

- The eight pages became Django views and templates, reusing the Phase 2 CSS.
- Browser storage was replaced by database models (`User`, `Recipe`,
  `Ingredient`, `Favorite`) accessed through the Django ORM, so all visitors
  share the same data.
- The Phase 2 storage, authentication, and navigation scripts were retired.
  Login, roles, and access control are now handled by Django on the server,
  and passwords are hashed instead of being kept in the browser.
- The separate user login and admin login pages were merged into one login
  page that redirects each role to its own main page.
- JavaScript is now limited to client-side validation and interface behavior.
- A profile page with password change and optional recipe image URLs were
  added on top of the required pages.

The Phase 2 files are kept in the `HTML/` folder for design reference only;
they do not run as part of the Django site.

## Features

### Visitor

- View the home page and recipe categories.
- Create an account or log in.
- Protected pages redirect visitors to the login page and return them to the
  page they requested after a successful login.

### Registered user

- Browse all recipes.
- Search and filter recipes by name, ingredient, and course. Filters can be
  combined, the number of results is shown, entered values are kept, and the
  filters can be cleared.
- Open a recipe to see its description, ingredients, and preparation steps.
- Add recipes to favorites or remove them.
- View only their own favorites.
- View and edit their profile and change their password.

### Administrator

- View all recipes in the management page.
- Add a recipe with one or more ingredients.
- Edit a recipe and its ingredients.
- Delete a recipe after a confirmation dialog that warns the deletion is
  permanent and also removes its ingredients and favorites.
- Recipe name availability is checked while typing.

### Accounts and security

- One login page for both roles. Users are sent to the recipe list and
  administrators to the recipe management page.
- A generic login error that does not reveal whether the username or the
  password was wrong.
- Passwords are hashed by Django and are never stored in plain text.
- Logout works by POST only.
- The session ends when the browser is closed.
- Wrong-role access is blocked: administrators cannot open user pages and
  users cannot open management pages.

## Technology

- Python 3.10 or newer
- Django 5.2.20
- SQLite (Django default database)
- HTML, CSS, and vanilla JavaScript
- No third-party Django packages and no CSS or JavaScript frameworks

JavaScript is used only for client-side validation and interface behavior
(live username/email and recipe-name availability checks, password-match
check, and adding/removing ingredient rows). It never stores data and never
decides access. No `localStorage` or `sessionStorage` is used.

## How to Run

### Windows (cmd)

```cmd
cd Full-Tank
py -m venv venv
venv\Scripts\python.exe -m pip install -r requirements.txt
venv\Scripts\python.exe manage.py migrate
venv\Scripts\python.exe manage.py runserver
```

### macOS / Linux

```bash
cd Full-Tank
python3 -m venv venv
venv/bin/python -m pip install -r requirements.txt
venv/bin/python manage.py migrate
venv/bin/python manage.py runserver
```

Then open <http://127.0.0.1:8000/> in the browser.
The Django admin panel is at <http://127.0.0.1:8000/admin/>.

The submitted copy includes a demo `db.sqlite3` with ready-made accounts and
recipes, so `migrate` reports no migrations to apply. To start from an empty
database instead, delete `db.sqlite3`, run `migrate`, and create a superuser:

```cmd
venv\Scripts\python.exe manage.py createsuperuser
```

## Demo Accounts

These accounts exist in the included demo database, which also contains four
recipes (Breakfast, Main Course, Dessert, and Drink) with ingredients, and two
recipes saved in the regular user's favorites. The demo data was entered
through the website itself.

| Purpose | Username | Password |
| --- | --- | --- |
| Django admin superuser | `superman` | `SuperPass123` |
| Site administrator | `admin` | `AdminPass123` |
| Regular user | `user` | `UserPass123` |

The superuser is only for the Django admin panel. The site administrator
account manages recipes through the website and does not have Django admin
access.

## Pages and URLs

| URL | Name | Who can open it | Description |
| --- | --- | --- | --- |
| `/` | `home` | Everyone | Home page and categories |
| `/accounts/signup/` | `signup` | Visitor | Create account |
| `/accounts/login/` | `login` | Visitor | Log in |
| `/accounts/logout/` | `logout` | Logged-in user (POST only) | Log out |
| `/accounts/profile/` | `profile` | Logged-in user | Profile and password change |
| `/accounts/check-username/` | `check_username` | Everyone | JSON username availability |
| `/accounts/check-email/` | `check_email` | Everyone | JSON email availability |
| `/recipes/` | `recipe_list` | User | Browse and search recipes |
| `/recipes/<id>/` | `recipe_detail` | User | Recipe details |
| `/recipes/<id>/favorite/` | `favorite_toggle` | User (POST only) | Add/remove favorite |
| `/favorites/` | `favorites` | User | My favorites |
| `/manage/recipes/` | `manage_recipes` | Administrator | Manage recipes |
| `/manage/recipes/new/` | `recipe_create` | Administrator | Add recipe |
| `/manage/recipes/<id>/edit/` | `recipe_edit` | Administrator | Edit recipe |
| `/manage/recipes/<id>/delete/` | `recipe_delete` | Administrator (POST only) | Delete recipe |
| `/manage/check-recipe-name/` | `check_recipe_name` | Administrator | JSON recipe-name availability |
| `/admin/` | — | Superuser | Django admin panel |

## Models

### User (`accounts.User`)

Extends Django's `AbstractUser` and adds:

- `role` — `user` or `admin`, default `user`.
- `bio` — optional profile text.
- `preferred_course` — optional favorite course.
- `email_updates` — boolean, default `True`.

### Recipe (`recipes.Recipe`)

- `name` — 3–60 characters, unique ignoring case (database constraint on the
  lowercased name).
- `course` — Breakfast, Appetizer, Main Course, Dessert, or Drink.
- `description` — at least 20 characters.
- `image_url` — optional image link.
- `instructions` — at least 20 characters, shown as preparation steps.
- `created_by` — foreign key to `User`, `on_delete=SET_NULL`, so recipes stay
  in the catalog if their creator's account is deleted.

### Ingredient (`recipes.Ingredient`)

- `recipe` — foreign key to `Recipe`, `on_delete=CASCADE`, so ingredients are
  deleted with their recipe.
- `name` — 2–40 characters.
- `quantity` — required, up to 30 characters.

### Favorite (`recipes.Favorite`)

- `user` — foreign key to `User`, `on_delete=CASCADE`.
- `recipe` — foreign key to `Recipe`, `on_delete=CASCADE`, so a deleted recipe
  disappears from everyone's favorites.
- A unique constraint on (`user`, `recipe`) prevents saving the same recipe
  twice.

## Validation

Validation runs in the browser for quick feedback and again on the server,
which is the final authority. All forms are Django forms; nothing is saved
directly from `request.POST`. Errors are shown beside their fields, entered
values are kept after an error, and every successful POST redirects with a
message.

### Sign up (`accounts/forms.py`, `accounts/validators.py`, `static/js/signup.js`)

- Username: 3–20 characters, letters, digits, and underscores only, unique
  ignoring case. Availability is checked live while typing.
- Email: required, valid format, unique ignoring case, checked live.
- Role: only `user` or `admin` can be chosen.
- Password: at least 8 characters with an uppercase letter, a lowercase
  letter, and a digit, enforced on the server by the custom
  `StrongPasswordValidator` registered in `AUTH_PASSWORD_VALIDATORS`, in
  addition to Django's default validators. The two password fields must match,
  checked live in the browser and again on the server.
- Self-registered accounts never receive `is_staff` or `is_superuser`, even
  when the administrator role is chosen.

### Login and logout (`accounts/views.py`)

- Wrong username or password produces one generic error.
- Already logged-in users are redirected away from the login and sign-up
  pages to their role's main page.
- Logout accepts POST only and returns to the login page.

### Recipes (`recipes/forms.py`, `static/js/recipe-form.js`)

- Recipe name: 3–60 characters, unique ignoring case, checked live while
  typing; when editing, the recipe's own name is ignored by the check.
- Description and instructions: at least 20 characters each.
- At least one ingredient is required; ingredient names are 2–40 characters,
  quantities are required, and duplicate ingredient names inside one recipe
  are rejected ignoring case.
- Search fields are optional and length-limited; invalid search input shows
  field errors and no results.

### Profile (`accounts/forms.py`)

- Username and email stay unique ignoring case when edited, excluding the
  current account.
- Password change uses Django's `PasswordChangeForm`, so the new password
  follows the same strength rules and the session stays valid afterwards.

## Assumptions

- Login uses the username and password on one page for both roles, replacing
  the separate email login and admin login pages from Phase 2.
- Anyone may self-register as an administrator, as the brief allows choosing
  the role at sign-up, but such accounts get no Django admin access
  (`is_staff` and `is_superuser` stay `False`). Only the superuser created
  with `createsuperuser` can open `/admin/`.
- Email uniqueness is enforced in the sign-up and profile forms ignoring
  case, because Django's `AbstractUser` email field is not unique in the
  database by itself.
- The username, email, and recipe-name availability endpoints return only
  `{"taken": true/false}` and no other data. They are feedback only; the
  server-side form checks are final.
- After login, a safe `next` address (for example, the protected page a
  visitor originally requested) takes priority over the role's main page.
- Recipe images are optional external image URLs; there is no image upload.
- The profile page is an extra page beyond the eight required pages.
- The old Phase 2 `HTML/` folder is kept for design reference only. It does
  not run inside Django, and none of its storage scripts are used.

## Project Structure

```text
Full-Tank/
├── accounts/        # Custom user, sign up, login, logout, profile
├── config/          # Project settings and root URLs
├── recipes/         # Recipe, ingredient, favorite models and pages
├── templates/       # Django templates (base, accounts, recipes, manage)
├── static/          # CSS and JavaScript
├── HTML/            # Phase 2 reference only, not used by Django
├── db.sqlite3       # Demo database
├── manage.py
└── requirements.txt
```

## Tests

Account tests cover sign up (valid, administrator, invalid input, duplicate
username/email ignoring case), login redirects by role, the generic login
error, POST-only logout, wrong-role and guest access, the availability
endpoints, and the password validator:

```cmd
venv\Scripts\python.exe manage.py test
```

All 13 tests pass.

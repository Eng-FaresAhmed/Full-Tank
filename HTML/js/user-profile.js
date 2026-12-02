const USERS_STORAGE_KEY = "ft_users";
const SESSION_STORAGE_KEY = "ft_session";

if (typeof window.normalizeText !== "function") {
  window.normalizeText = function (value) {
    return String(value ?? "").trim();
  };
}

if (typeof window.requireLogin !== "function") {
  window.requireLogin = function () {
    let session = null;
    try {
      session = JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) || "null");
    } catch {
      session = null;
    }

    let users = [];
    try {
      users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
    } catch {
      users = [];
    }

    if (!Array.isArray(users) || users.length === 0) {
      users = [
        {
          id: 1,
          fullName: "Sample User",
          username: "555",
          email: "OOO@G",
          bio: "",
          preferredCourse: "main-course",
          emailUpdates: false,
          role: "user"
        }
      ];
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }

    if (!session || (!session.id && !session.username)) {
      const firstUser = users[0];
      session = {
        id: firstUser.id,
        username: firstUser.username,
        role: firstUser.role || "user"
      };
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }

    return true;
  };
}

function findFieldElement(selectors) {
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el) return el;
  }
  return null;
}

function getProfileElements() {
  return {
    fullNameEl: findFieldElement(['#full-name', '[name="full-name"]', '#fullName', '[name="fullName"]']),
    usernameEl: findFieldElement(['#username', '[name="username"]']),
    emailEl: findFieldElement(['#email', '[name="email"]']),
    bioEl: findFieldElement(['#bio', '[name="bio"]', '#about', '[name="about"]']),
    preferredCourseEl: findFieldElement(['#preferred-course', '[name="preferred-course"]']),
    emailUpdatesEl: findFieldElement(['#email-updates', '[name="email-updates"]'])
  };
}

function getCurrentProfileRecord() {
  window.requireLogin();

  let session = null;
  let users = [];
  try {
    session = JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) || "null");
  } catch {
    session = null;
  }
  try {
    users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
  } catch {
    users = [];
  }

  if (!Array.isArray(users) || users.length === 0) {
    return { users: [], index: -1, user: null, session };
  }

  let index = -1;
  if (session) {
    if (session.id !== undefined && session.id !== null) {
      index = users.findIndex((u) => String(u.id) === String(session.id));
    }
    if (index === -1 && session.username) {
      const targetUsername = normalizeText(session.username).toLowerCase();
      index = users.findIndex(
        (u) => normalizeText(u.username).toLowerCase() === targetUsername
      );
    }
  }

  if (index === -1) {
    index = 0;
  }

  return { users, index, user: users[index], session };
}

function fillProfileInputs(user) {
  if (!user) return;

  const {
    fullNameEl,
    usernameEl,
    emailEl,
    bioEl,
    preferredCourseEl,
    emailUpdatesEl
  } = getProfileElements();

  if (fullNameEl) {
    fullNameEl.value = user.fullName ?? user["full-name"] ?? user.name ?? "";
  }
  if (usernameEl) {
    usernameEl.value = user.username ?? "";
  }
  if (emailEl) {
    emailEl.value = user.email ?? "";
  }
  if (bioEl) {
    bioEl.value = user.bio ?? user.about ?? "";
  }
  if (preferredCourseEl && (user.preferredCourse ?? user["preferred-course"])) {
    preferredCourseEl.value = user.preferredCourse ?? user["preferred-course"];
  }
  if (emailUpdatesEl) {
    emailUpdatesEl.checked = Boolean(user.emailUpdates ?? user["email-updates"]);
  }
}

function renderSummary() {
  const { user } = getCurrentProfileRecord();
  if (!user) return;

  const fullName = normalizeText(user.fullName ?? user["full-name"] ?? user.name ?? "");
  const username = normalizeText(user.username ?? "");
  const email = normalizeText(user.email ?? "");
  const bio = normalizeText(user.bio ?? user.about ?? "");
  const role = normalizeText(user.role ?? "user");

  const summaryMap = {
    summaryName: fullName || username,
    profileName: fullName || username,
    summaryUsername: username ? `@${username.replace(/^@/, "")}` : "",
    profileUsername: username ? `@${username.replace(/^@/, "")}` : "",
    summaryEmail: email,
    profileEmail: email,
    summaryBio: bio,
    profileBio: bio,
    summaryAbout: bio,
    profileAbout: bio,
    summaryRole: role,
    profileRole: role
  };

  Object.entries(summaryMap).forEach(([id, text]) => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = text;
    }
  });

  fillProfileInputs(user);
}

function saveProfileChanges(event) {
  if (event) {
    event.preventDefault();
  }

  const { users, index, user, session } = getCurrentProfileRecord();
  if (index === -1 || !user) return;

  const {
    fullNameEl,
    usernameEl,
    emailEl,
    bioEl,
    preferredCourseEl,
    emailUpdatesEl
  } = getProfileElements();

  const updatedFullName = fullNameEl
    ? normalizeText(fullNameEl.value)
    : normalizeText(user.fullName ?? user["full-name"] ?? user.name ?? "");

  const updatedUsername = usernameEl
    ? normalizeText(usernameEl.value)
    : normalizeText(user.username ?? "");

  const updatedEmail = emailEl
    ? normalizeText(emailEl.value)
    : normalizeText(user.email ?? "");

  const updatedBio = bioEl
    ? normalizeText(bioEl.value)
    : normalizeText(user.bio ?? user.about ?? "");

  const updatedCourse = preferredCourseEl
    ? preferredCourseEl.value
    : (user.preferredCourse ?? user["preferred-course"] ?? "main-course");

  const updatedEmailUpdates = emailUpdatesEl
    ? Boolean(emailUpdatesEl.checked)
    : Boolean(user.emailUpdates ?? user["email-updates"]);

  const updatedUser = {
    ...user,
    fullName: updatedFullName,
    "full-name": updatedFullName,
    username: updatedUsername,
    email: updatedEmail,
    bio: updatedBio,
    about: updatedBio,
    preferredCourse: updatedCourse,
    "preferred-course": updatedCourse,
    emailUpdates: updatedEmailUpdates,
    "email-updates": updatedEmailUpdates
  };

  users[index] = updatedUser;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  const updatedSession = {
    ...(session || {}),
    id: updatedUser.id,
    username: updatedUser.username || session?.username || "555",
    role: updatedUser.role || "user"
  };
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));

  renderSummary();
  showSaveFeedback("تم حفظ التعديلات بنجاح.");
}

function showSaveFeedback(message) {
  const statusEl =
    document.getElementById("saveStatus") ||
    document.getElementById("profileMessage") ||
    document.querySelector(".save-status");

  if (statusEl) {
    statusEl.textContent = message;
    return;
  }

  console.info(message);
}

function bindProfileEvents() {
  const form =
    document.getElementById("profileForm") ||
    document.getElementById("editProfileForm") ||
    document.querySelector("form");

  if (form) {
    form.addEventListener("submit", saveProfileChanges);
  }

  const saveBtn =
    document.getElementById("saveChangesBtn") ||
    document.getElementById("saveBtn") ||
    document.querySelector('[data-action="save-profile"]') ||
    (form ? form.querySelector('button[type="submit"], input[type="submit"]') : null);

  if (saveBtn && saveBtn.type !== "submit") {
    saveBtn.addEventListener("click", saveProfileChanges);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.requireLogin();
  bindProfileEvents();
  renderSummary();
});
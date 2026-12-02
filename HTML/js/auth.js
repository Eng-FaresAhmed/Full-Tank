const FullTankAuth = (() => {
  function signup({ name, email, password, role = "user" }) {
    const check = FullTankValidation.validateSignup({ name, email, password });
    if (!check.valid) return { ok: false, errors: check.errors };

    const normalizedEmail = String(email).trim().toLowerCase();
    const users = FullTankStorage.getUsers();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, errors: { email: "Email is already registered." } };
    }

    const newUser = {
      id: "usr_" + Date.now(),
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role,
      bio: "",
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    FullTankStorage.saveUsers(users);
    FullTankStorage.setCurrentUser(newUser);
    return { ok: true, user: FullTankStorage.getCurrentUser() };
  }

  function login({ email, password }) {
    const check = FullTankValidation.validateLogin({ email, password });
    if (!check.valid) return { ok: false, errors: check.errors };

    const normalizedEmail = String(email).trim().toLowerCase();
    const users = FullTankStorage.getUsers();
    const matched = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!matched) {
      return { ok: false, errors: { form: "Invalid email or password." } };
    }

    FullTankStorage.setCurrentUser(matched);
    return { ok: true, user: FullTankStorage.getCurrentUser() };
  }

  function logout(redirectTo = "./login.html") {
    FullTankStorage.setCurrentUser(null);
    if (redirectTo) {
      window.location.href = redirectTo;
    }
  }

  function requireAuth(redirectTo = "./login.html") {
    const user = FullTankStorage.getCurrentUser();
    if (!user) {
      window.location.href = redirectTo;
      return null;
    }
    return user;
  }

  return {
    signup,
    login,
    logout,
    requireAuth
  };
})();
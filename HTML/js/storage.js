const FullTankStorage = (() => {
  const KEYS = {
    USERS: "fulltank_users",
    SESSION: "fulltank_session",
    RECIPES: "fulltank_recipes",
    FAVORITES: "fulltank_favorites"
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getUsers() {
    return read(KEYS.USERS, []);
  }

  function saveUsers(users) {
    write(KEYS.USERS, users);
  }

  function getCurrentUser() {
    return read(KEYS.SESSION, null);
  }

  function setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(KEYS.SESSION);
      return;
    }
    const { password, ...safeUser } = user;
    write(KEYS.SESSION, safeUser);
  }

  function getRecipes() {
    return read(KEYS.RECIPES, []);
  }

  function saveRecipes(recipes) {
    write(KEYS.RECIPES, recipes);
  }

  function getFavorites(userId) {
    const allFavs = read(KEYS.FAVORITES, {});
    return userId ? (allFavs[userId] || []) : [];
  }

  function toggleFavorite(userId, recipeId) {
    if (!userId) return [];
    const allFavs = read(KEYS.FAVORITES, {});
    const current = new Set(allFavs[userId] || []);
    if (current.has(recipeId)) {
      current.delete(recipeId);
    } else {
      current.add(recipeId);
    }
    allFavs[userId] = Array.from(current);
    write(KEYS.FAVORITES, allFavs);
    return allFavs[userId];
  }

  return {
    getUsers,
    saveUsers,
    getCurrentUser,
    setCurrentUser,
    getRecipes,
    saveRecipes,
    getFavorites,
    toggleFavorite
  };
})();
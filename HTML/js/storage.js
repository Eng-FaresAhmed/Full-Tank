/* Shared storage layer for FullTank.
   User and recipe records are stored in localStorage; the active login uses sessionStorage. */
const FullTankStorage = (() => {
    const PREFIX = "recipeFinder_";
    const TABLE_KEYS = {
        users: PREFIX + "users",
        recipes: PREFIX + "recipes",
        favorites: PREFIX + "favorites"
    };
    const SESSION_KEY = PREFIX + "session";

    // These are the four dishes that were already shown on the Phase 1 homepage.
    // They are kept as starter records so the homepage keeps its original content and design.
    const STARTER_RECIPES = [
        {
            id: 1, name: "Creamy Garlic Pasta", course: "Italian",
            description: "A delicious pasta with creamy garlic sauce.",
            image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600",
            time: "25 min", rating: "4.9",
            ingredients: [{name:"Pasta",quantity:"200 g"},{name:"Garlic",quantity:"2 cloves"},{name:"Cream",quantity:"1 cup"}],
            instructions: "Cook the pasta. Prepare a creamy garlic sauce, then mix it with the pasta."
        },
        {
            id: 2, name: "Grilled Beef Steak", course: "Mediterranean",
            description: "Juicy grilled beef with fresh herbs and spices.",
            image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600",
            time: "40 min", rating: "4.8",
            ingredients: [{name:"Beef steak",quantity:"1 piece"},{name:"Olive oil",quantity:"1 tbsp"},{name:"Mixed herbs",quantity:"1 tsp"}],
            instructions: "Season the steak with oil and herbs, then grill until it reaches your preferred doneness."
        },
        {
            id: 3, name: "Honey Glazed Salmon", course: "Healthy",
            description: "Fresh salmon with a sweet and tasty glaze.",
            image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600",
            time: "30 min", rating: "4.9",
            ingredients: [{name:"Salmon",quantity:"1 fillet"},{name:"Honey",quantity:"1 tbsp"},{name:"Lemon",quantity:"1/2"}],
            instructions: "Brush salmon with honey and lemon, then bake or grill until cooked through."
        },
        {
            id: 4, name: "Mushroom Risotto", course: "Japanese",
            description: "A warm and creamy dish full of rich flavor.",
            image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600",
            time: "35 min", rating: "4.7",
            ingredients: [{name:"Rice",quantity:"1 cup"},{name:"Mushrooms",quantity:"150 g"},{name:"Vegetable stock",quantity:"3 cups"}],
            instructions: "Cook mushrooms, add rice, and gradually stir in warm stock until creamy."
        }
    ];

    function readArray(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return Array.isArray(value) ? value : [];
        } catch (error) {
            return [];
        }
    }

    function getAll(table) {
        const key = TABLE_KEYS[table];
        return key ? readArray(key) : [];
    }

    function getById(table, id) {
        return getAll(table).find(record => String(record.id) === String(id)) || null;
    }

    function insert(table, record) {
        const key = TABLE_KEYS[table];
        if (!key) return null;
        const records = getAll(table);
        const counterKey = PREFIX + table + "_nextId";
        let nextId = Number(localStorage.getItem(counterKey));
        if (!Number.isInteger(nextId) || nextId < 1) {
            nextId = records.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
        }
        const newRecord = { ...record, id: nextId };
        records.push(newRecord);
        localStorage.setItem(key, JSON.stringify(records));
        localStorage.setItem(counterKey, String(nextId + 1));
        return newRecord;
    }

    function update(table, id, changes) {
        const key = TABLE_KEYS[table];
        if (!key) return null;
        const records = getAll(table);
        const index = records.findIndex(item => String(item.id) === String(id));
        if (index === -1) return null;
        records[index] = { ...records[index], ...changes, id: records[index].id };
        localStorage.setItem(key, JSON.stringify(records));
        return records[index];
    }

    function remove(table, id) {
        const key = TABLE_KEYS[table];
        if (!key) return false;
        const records = getAll(table);
        const filtered = records.filter(item => String(item.id) !== String(id));
        localStorage.setItem(key, JSON.stringify(filtered));
        return filtered.length !== records.length;
    }

    function find(table, predicate) {
        return getAll(table).filter(predicate);
    }

    function getUsers() { return getAll("users"); }
    function saveUsers(users) {
        const safeUsers = Array.isArray(users) ? users : [];
        localStorage.setItem(TABLE_KEYS.users, JSON.stringify(safeUsers));
        const next = safeUsers.reduce((max, user) => Math.max(max, Number(user.id) || 0), 0) + 1;
        localStorage.setItem(PREFIX + "users_nextId", String(next));
    }

    function getRecipes() {
        const saved = localStorage.getItem(TABLE_KEYS.recipes);
        if (saved === null) {
            // One-time migration of the original Phase 1 homepage dishes into storage.
            const oldRecipes = readArray("fullTankRecipes");
            const starter = oldRecipes.length ? oldRecipes : STARTER_RECIPES;
            localStorage.setItem(TABLE_KEYS.recipes, JSON.stringify(starter));
            localStorage.setItem(PREFIX + "recipes_nextId", String(starter.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1));
            return starter;
        }
        return readArray(TABLE_KEYS.recipes);
    }

    function saveRecipes(recipes) {
        const safeRecipes = Array.isArray(recipes) ? recipes : [];
        localStorage.setItem(TABLE_KEYS.recipes, JSON.stringify(safeRecipes));
        const next = safeRecipes.reduce((max, recipe) => Math.max(max, Number(recipe.id) || 0), 0) + 1;
        localStorage.setItem(PREFIX + "recipes_nextId", String(next));
    }

    function getCurrentUser() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null;
        } catch (error) {
            return null;
        }
    }

    function setCurrentUser(user) {
        if (!user) {
            sessionStorage.removeItem(SESSION_KEY);
            return;
        }
        const { password, ...safeUser } = user;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
            id: safeUser.id,
            username: safeUser.username || safeUser.name || "",
            email: safeUser.email || "",
            role: safeUser.role || "user"
        }));
    }

    function getFavorites(userId) {
        return getAll("favorites").filter(item => String(item.userId) === String(userId)).map(item => item.recipeId);
    }

    function toggleFavorite(userId, recipeId) {
        const favorites = getAll("favorites");
        const existing = favorites.find(item =>
            String(item.userId) === String(userId) && String(item.recipeId) === String(recipeId)
        );
        if (existing) {
            remove("favorites", existing.id);
            return false;
        }
        insert("favorites", { userId, recipeId });
        return true;
    }

    return {
        getAll, getById, insert, update, remove, find,
        getUsers, saveUsers, getRecipes, saveRecipes,
        getCurrentUser, setCurrentUser, getFavorites, toggleFavorite
    };
})();

// localStorage-based user auth system (no email required)

export interface User {
    username: string;
    passwordHash: string; // simple hash for demo
    createdAt: string;
}

const USERS_KEY = "nextcommerce_users";
const SESSION_KEY = "nextcommerce_session";

// Simple hash (for demo purposes — not cryptographic)
function simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
}

function getUsers(): User[] {
    if (typeof window === "undefined") return [];
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    } catch {
        return [];
    }
}

// Register a new user — returns error string or null on success
export function registerUser(username: string, password: string): string | null {
    const trimmed = username.trim().toLowerCase();
    if (trimmed.length < 3) return "Username must be at least 3 characters.";
    if (password.length < 4) return "Password must be at least 4 characters.";

    const users = getUsers();
    if (users.find((u) => u.username === trimmed)) {
        return `Username "${trimmed}" is already taken.`;
    }

    users.push({
        username: trimmed,
        passwordHash: simpleHash(password),
        createdAt: new Date().toISOString(),
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    // Auto login after register
    localStorage.setItem(SESSION_KEY, trimmed);
    return null;
}

// Login — returns error string or null on success
export function loginUser(username: string, password: string): string | null {
    const trimmed = username.trim().toLowerCase();
    const users = getUsers();
    const user = users.find((u) => u.username === trimmed);
    if (!user) return "No account found with that username.";
    if (user.passwordHash !== simpleHash(password)) return "Incorrect password.";
    localStorage.setItem(SESSION_KEY, trimmed);
    return null;
}

// Get current logged-in username (or null)
export function getSession(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(SESSION_KEY);
}

// Logout
export function logoutUser(): void {
    localStorage.removeItem(SESSION_KEY);
}

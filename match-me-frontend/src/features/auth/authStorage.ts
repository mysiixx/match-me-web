const AUTH_TOKEN_KEY = "archetype_match_user_auth_token";

export function saveToken(token: string, remember: boolean): void {
    // Persist the JWT so the session survives page refreshes and browser closes.
    if (remember) {
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
    else {
        sessionStorage.setItem(AUTH_TOKEN_KEY, token);
        localStorage.removeItem(AUTH_TOKEN_KEY);
    }
}

export function getToken(): string | null {
    // Read the current token snapshot from local or session storage during auth bootstrap.
    const localStorageKey = localStorage.getItem(AUTH_TOKEN_KEY)
    return localStorageKey ? localStorageKey : sessionStorage.getItem(AUTH_TOKEN_KEY);
}

export function removeToken(): void {
    // Clear the persisted token on logout.
    localStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
}

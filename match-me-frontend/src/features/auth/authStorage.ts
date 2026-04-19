const AUTH_TOKEN_KEY = "archetype_match_user_auth_token";

export function saveToken(token: string): void {
    // Persist the JWT so the session survives page refreshes.
    localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getToken(): string | null {
    // Read the current token snapshot from storage during auth bootstrap.
    return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function removeToken(): void {
    // Clear the persisted token on logout.
    localStorage.removeItem(AUTH_TOKEN_KEY);
}

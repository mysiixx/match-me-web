const AUTH_TOKEN_KEY = "archetype_match_user_auth_token";
const AUTH_REFRESH_TOKEN_KEY = "archetype_match_user_refresh_token";

export type StoredAuthTokens = {
    accessToken: string;
    refreshToken: string | null;
};

export function saveAuthTokens(accessToken: string, refreshToken: string | null, remember: boolean): void {
    saveToken(accessToken, remember);

    if (refreshToken && remember) {
        localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, refreshToken);
        sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    } else {
        localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
        sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    }
}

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

export function getRefreshToken(): string | null {
    const localStorageKey = localStorage.getItem(AUTH_REFRESH_TOKEN_KEY);
    return localStorageKey ? localStorageKey : sessionStorage.getItem(AUTH_REFRESH_TOKEN_KEY);
}

export function getStoredAuthTokens(): StoredAuthTokens | null {
    const accessToken = getToken();

    if (!accessToken) {
        return null;
    }

    return {
        accessToken,
        refreshToken: getRefreshToken()
    };
}

export function removeToken(): void {
    // Clear the persisted token on logout.
    localStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
}

const AUTH_ACCESS_TOKEN_KEY = "archetype_match_user_auth_token";
const AUTH_REFRESH_TOKEN_KEY = "archetype_match_user_refresh_token";

export type StoredAuthTokens = {
    accessToken: string;
    refreshToken: string | null;
};

export function saveAuthTokens(accessToken: string, refreshToken: string | null, remember: boolean): void {
    saveAccessToken(accessToken, remember);

    if (refreshToken && remember) {
        localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, refreshToken);
        sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    } else {
        localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
        sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    }
}

export function saveAccessToken(accessToken: string, remember: boolean): void {
    // Persist the JWT so the session survives page refreshes and browser closes.
    if (remember) {
        localStorage.setItem(AUTH_ACCESS_TOKEN_KEY, accessToken);
        sessionStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
    }
    else {
        sessionStorage.setItem(AUTH_ACCESS_TOKEN_KEY, accessToken);
        localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
    }
}

export function getAccessToken(): string | null {
    // Read the current access token snapshot from local or session storage during auth bootstrap.
    const localStorageKey = localStorage.getItem(AUTH_ACCESS_TOKEN_KEY)
    return localStorageKey ? localStorageKey : sessionStorage.getItem(AUTH_ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
    const localStorageKey = localStorage.getItem(AUTH_REFRESH_TOKEN_KEY);
    return localStorageKey ? localStorageKey : sessionStorage.getItem(AUTH_REFRESH_TOKEN_KEY);
}

export function getStoredAuthTokens(): StoredAuthTokens | null {
    const accessToken = getAccessToken();

    if (!accessToken) {
        return null;
    }

    return {
        accessToken,
        refreshToken: getRefreshToken()
    };
}

export function removeAuthTokens(): void {
    // Clear the persisted auth tokens on logout.
    localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
    localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
}

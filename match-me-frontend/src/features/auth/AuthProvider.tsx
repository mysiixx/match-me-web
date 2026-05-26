import { type ReactNode, useEffect, useState } from "react";
import { getRefreshToken, getToken, removeToken, saveAuthTokens } from "./authStorage.ts";
import { AuthContext } from "./AuthContext.tsx";
import { getMe, refreshAccessToken, type GetMeResponseType } from "../../api/auth.ts";
import { setAuthRefreshHandler } from "../../api/request.ts";

function AuthProvider({ children }: { children: ReactNode }) {
    // Keep the token in React state so auth-dependent UI can re-render immediately.
    // The initial value is read from localStorage on the first render.
    const [token, setToken] = useState<string | null>(getToken());
    const [isAuthLoading, setIsAuthLoading] = useState(true);
    const isAuthenticated: boolean = token != null;
    const [userSummary, setUserSummary] = useState<GetMeResponseType | null>(null);

    useEffect(() => {
        function handleUnauthorized() {
            logout();
        }

        window.addEventListener("auth:unauthorized", handleUnauthorized);

        return () => {
            window.removeEventListener("auth:unauthorized", handleUnauthorized);
        };
    }, []);

    useEffect(() => {
        setAuthRefreshHandler(async () => {
            const savedRefreshToken = getRefreshToken();

            if (!savedRefreshToken) {
                return null;
            }

            try {
                const response = await refreshAccessToken(savedRefreshToken);
                saveAuthTokens(response.accessToken, response.refreshToken, true);
                setToken(response.accessToken);
                return response.accessToken;
            } catch {
                removeToken();
                setUserSummary(null);
                setToken(null);
                return null;
            }
        });

        return () => {
            setAuthRefreshHandler(null);
        };
    }, []);

    useEffect(() => {
        // No token means there is nothing to validate with the backend.
        if (token === null) {
            setIsAuthLoading(false);
            return;
        }

        const savedToken = token;
        let isActive = true;

        // A token found in localStorage is only a hint.
        // Validate it with /me before treating the session as trusted.
        async function validateSession() {
            setIsAuthLoading(true);

            try {
                setUserSummary(await getMe(savedToken));
            } catch (error) {
                removeToken();
                setUserSummary(null);

                if (isActive) {
                    setToken(null);
                }

                if (error instanceof Error) {
                    console.log(error.message);
                } else {
                    console.log("Unknown Error");
                }
            } finally {
                if (isActive) {
                    setIsAuthLoading(false);
                }
            }
        }

        void validateSession();

        // Ignore async results after unmount to avoid updating unmounted state.
        return () => {
            isActive = false;
        };
    }, [token]);

    function login(accessToken: string, refreshToken: string | null, remember: boolean) {
        // After a successful login, persist the token and update React state
        // so protected routes become available immediately. [token] effect also updates userSummary
        saveAuthTokens(accessToken, refreshToken, remember);
        setToken(accessToken);
    }

    function logout() {
        // Logout removes the token from both storage and React state. Also remove userSummary from state.
        // Updating state triggers a re-render for auth-dependent UI.
        removeToken();
        setToken(null);
        setUserSummary(null);
    }

    function updateUserSummary(updates: Partial<GetMeResponseType>) {
        setUserSummary(prev => prev ? { ...prev, ...updates } : prev);
    }

    return (
        <AuthContext value={{ token, isAuthenticated, isAuthLoading, userSummary, login, logout, updateUserSummary }}>
            {children}
        </AuthContext>
    )
}

export default AuthProvider;

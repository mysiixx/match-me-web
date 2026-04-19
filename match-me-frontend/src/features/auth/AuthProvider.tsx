import {type ReactNode, useContext, useState} from "react";
import {getToken, removeToken, saveToken} from "./authStorage.ts";
import {AuthContext} from "./AuthContext.tsx";

function AuthProvider({children}: { children: ReactNode }) {
    // Keep the token in React state so auth-dependent UI can re-render immediately.
    // The initial value is read from localStorage on the first render.
    const [token, setToken] = useState<string | null>(getToken());

    const isAuthenticated: boolean = token != null;

    function login(token: string) {
        // After a successful login, persist the token and update React state
        // so protected routes become available immediately.
        saveToken(token);
        setToken(token);
    }

    function logout() {
        // Logout removes the token from both storage and React state.
        // Updating state triggers a re-render for auth-dependent UI.
        removeToken();
        setToken(null);
    }

    return (
        <AuthContext value={{isAuthenticated, login, logout}}>
            {children}
        </AuthContext>
    )

}

export default AuthProvider;

export const useAuth = () => {
    return useContext(AuthContext)
}

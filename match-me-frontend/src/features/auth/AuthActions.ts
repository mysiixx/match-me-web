import {login as loginRequest, type LoginRegisterRequestType, register as registerRequest} from "../../api/auth.ts";
import type {AuthContextType} from "./AuthContext.tsx"
import type {NavigateFunction} from "react-router-dom";

export async function handleLoginSubmit(auth: AuthContextType, navigate: NavigateFunction, credentials: LoginRegisterRequestType) {
    // First authenticate against the backend and receive a JWT.
    const response = await loginRequest(credentials);
    // Then hand the token to the auth layer so it can persist it
    // and update the app-wide authenticated state.
    auth.login(response.token);
    // Navigate only after the auth state has been updated.
    navigate("/profile");
}

export async function handleRegisterSubmit(auth: AuthContextType, navigate: NavigateFunction, credentials: LoginRegisterRequestType) {
    await registerRequest(credentials);
    await handleLoginSubmit(auth, navigate, credentials);
}
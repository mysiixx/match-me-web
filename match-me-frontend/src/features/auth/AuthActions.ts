import {login as loginRequest, type LoginRegisterRequestType, register as registerRequest} from "../../api/auth.ts";
import type {AuthContextType} from "./AuthContext.tsx"
import type {NavigateFunction} from "react-router-dom";

export async function handleLoginSubmit(
    remember: boolean,
    auth: AuthContextType,
    navigate: NavigateFunction,
    credentials: LoginRegisterRequestType,
    onSuccess?: () => void,
    redirectOnSuccess: boolean = true
) {
    // First authenticate against the backend and receive a JWT.
    const response = await loginRequest({ ...credentials, rememberMe: remember });
    // Then hand the token and remember choice to the auth layer so it can persist it
    // and update the app-wide authenticated state.
    auth.login(response.accessToken ?? response.token, response.refreshToken, remember);
    // Navigate only after the auth state has been updated.
    if(onSuccess) {
        onSuccess();
    } else if(redirectOnSuccess) {
        navigate("/profile");
    }
}

export async function handleRegisterSubmit(
    remember: boolean,
    auth: AuthContextType,
    navigate: NavigateFunction,
    credentials: LoginRegisterRequestType,
    onSuccess?: () => void,
    redirectOnSuccess: boolean = true
) {
    await registerRequest(credentials);
    await handleLoginSubmit(remember, auth, navigate, credentials, onSuccess, redirectOnSuccess);
}

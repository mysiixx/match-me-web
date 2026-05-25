import {authenticatedRequest, request} from "./request.ts";

export type LoginRegisterRequestType = {
    email: string;
    password: string;
}
export type LoginRequestType = LoginRegisterRequestType & {
    rememberMe: boolean;
}
export type LoginResponseType = {
    token: string;
    accessToken: string;
    refreshToken: string | null;
    expiresIn: number;
}
export type RefreshTokenResponseType = {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export type RegisterResponseType = {
    id: number;
    email: string;
}
export type GetMeResponseType = {
    id: number;
    displayName: string;
    profilePictureUrl: string;
}

export async function login(credentials: LoginRequestType): Promise<LoginResponseType> {
    return request("/login", "POST", credentials);
}

export async function register(credentials: LoginRegisterRequestType): Promise<RegisterResponseType> {
    return request("/register", "POST", credentials);
}

export async function getMe(token: string): Promise<GetMeResponseType> {
    return authenticatedRequest("/me", "GET", token, "json");
}

export async function refreshAccessToken(refreshToken: string): Promise<RefreshTokenResponseType> {
    return request("/auth/refresh", "POST", { refreshToken });
}

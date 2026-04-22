import {authenticatedRequest, request} from "./request.ts";

export type LoginRegisterRequestType = {
    email: string;
    password: string;
}
export type LoginResponseType = {
    token: string;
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

export async function login(credentials: LoginRegisterRequestType): Promise<LoginResponseType> {
    return request("/login", "POST", credentials);
}

export async function register(credentials: LoginRegisterRequestType): Promise<RegisterResponseType> {
    return request("/register", "POST", credentials);
}

export async function getMe(token: string): Promise<GetMeResponseType> {
    return authenticatedRequest("/me", "GET", token, "json");


}


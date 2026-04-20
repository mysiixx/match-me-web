import {API_BASE_URL} from "../config/api.ts";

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
    const response = await fetch(API_BASE_URL + "/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/JSON"
        },
        body: JSON.stringify(credentials)
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(
            errorResponse.errors?.email?.[0]
            ?? errorResponse.errors?.password?.[0]
            ?? errorResponse.detail
            ?? "Request failed");
    }
    return response.json();
}

export async function getMe(token: string): Promise<GetMeResponseType> {
    const response = await fetch(API_BASE_URL + "/me", {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(
            errorResponse.errors?.email?.[0]
            ?? errorResponse.errors?.password?.[0]
            ?? errorResponse.detail
            ?? "Request failed");
    }
    return response.json();
}

export async function register(credentials: LoginRegisterRequestType): Promise<RegisterResponseType> {
    const response = await fetch(API_BASE_URL + "/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/JSON"
        },
        body: JSON.stringify(credentials)
    });
    if (response.status != 201) {
        const errorResponse = await response.json();
        throw new Error(
            errorResponse.errors?.email?.[0]
            ?? errorResponse.errors?.password?.[0]
            ?? errorResponse.detail
            ?? "Request failed");
    }
    return response.json();
}
import {API_BASE_URL} from "../config/api.ts";

export type LoginRequestType = {
    email: string;
    password: string;
}
export type LoginResponseType = {
    token: string;
}
export type GetMeResponseType = {
    id: number;
    displayName: string;
    profilePictureUrl: string;
}

export async function login(credentials: LoginRequestType): Promise<LoginResponseType> {
    const response = await fetch(API_BASE_URL + "/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/JSON"
        },
        body: JSON.stringify(credentials)
    });
    if (!response.ok) {
        throw new Error('Login failed');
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
        throw new Error('Request failed');
    }
    return response.json();
}
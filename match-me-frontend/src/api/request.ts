import {API_BASE_URL} from "../config/api.ts";

export async function request(endpoint: string, method: string, body?: unknown) {
    const requestOptions: RequestInit = {
        method: method
    };
    if (body != undefined) {
        requestOptions.headers = {
            "Content-Type": "application/json"
        };
        requestOptions.body = JSON.stringify(body);
    }

    return doFetch(API_BASE_URL + endpoint, requestOptions);
}

export async function authenticatedRequest(endpoint: string, method: string, token: string, body?: unknown) {
    const requestOptions: RequestInit = {
        method: method,
        headers: {
            "Authorization": `Bearer ${token}`
        }
    };
    if (body != undefined) {
        if (requestOptions.headers) {
            requestOptions.headers["Content-Type"] = "application/json";
        }
        requestOptions.body = JSON.stringify(body);
    }
    return doFetch(API_BASE_URL + endpoint, requestOptions);
}

async function doFetch (url: string, requestOptions: RequestInit){
    const response = await fetch(url, requestOptions);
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
import {API_BASE_URL} from "../config/api.ts";

export async function request(
    endpoint: string,
    method: string,
    body?: unknown
) {
    const requestOptions: RequestInit = {
        method: method
    };
    if (body != undefined) {
        requestOptions.headers = {
            "Content-Type": "application/json"
        };
        requestOptions.body = JSON.stringify(body);
    }

    return doFetch(API_BASE_URL + endpoint, requestOptions, "json");
}

export async function authenticatedRequest(
    endpoint: string,
    method: string,
    token: string,
    responseType: "json" | "blob" | "none",
    body?: unknown
) {
    const headers: Record<string, string> = {
        "Authorization": `Bearer ${token}`
    }
    if (body != undefined) {
        headers["Content-Type"] = "application/json";
    }

    const requestOptions: RequestInit = {
        method: method,
        headers: headers
    };
    if (body != undefined) {
        requestOptions.body = JSON.stringify(body);
    }
    return doFetch(API_BASE_URL + endpoint, requestOptions, responseType);
}

async function doFetch(
    url: string,
    requestOptions: RequestInit,
    responseType: "json" | "blob" | "none"
) {
    const response = await fetch(url, requestOptions);
    if (!response.ok) {
        const errorResponse = await response.json();
        if (response.status === 401) {
            window.dispatchEvent(new Event("auth:unauthorized"));
            throw new Error("Unauthorized");
        }
        if ( response.status === 403) {
            throw new Error(
                errorResponse.detail??
                "Not allowed / profile incomplete");
        }
        throw new Error(
            errorResponse.errors?.email?.[0]
            ?? errorResponse.errors?.password?.[0]
            ?? errorResponse.detail
            ?? "Request failed");
    }

    if (response.status === 204) {
        return null;
    }

    switch (responseType){
        case "json":
            return response.json();
        case "blob":
            return response.blob();
        case "none":
            return response.bytes();
    }
    return response.bytes();
}
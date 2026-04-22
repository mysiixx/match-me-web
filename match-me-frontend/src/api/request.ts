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

    return doFetch(API_BASE_URL + endpoint, requestOptions, "json");
}

export async function authenticatedRequest(endpoint: string, method: string, token: string, responseType: "json" | "blob", body?: unknown ) {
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
    return doFetch(API_BASE_URL + endpoint, requestOptions, responseType);
}

async function doFetch (url: string, requestOptions: RequestInit, responseType: "json" | "blob"){
    const response = await fetch(url, requestOptions);
    if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(
            errorResponse.errors?.email?.[0]
            ?? errorResponse.errors?.password?.[0]
            ?? errorResponse.detail
            ?? "Request failed");
    }
    switch (responseType){
        case "json":
            return response.json();
        case "blob":
            return response.blob();
    }
    return response.bytes();
}
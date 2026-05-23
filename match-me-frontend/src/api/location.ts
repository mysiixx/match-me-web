import { authenticatedRequest } from "./request";

export interface UpdateLocationRequest {
    latitude: number;
    longitude: number;
    preferredRadiusMeters: number;
    source: "BROWSER" | "MANUAL";
}

export interface UserLocationResponse {
    userId: number;
    latitude: number;
    longitude: number;
    preferredRadiusMeters: number;
    source: "BROWSER" | "MANUAL";
    updatedAt: string;
}

export async function getMyLocation(token: string): Promise<UserLocationResponse> {
    return authenticatedRequest("/me/location", "GET", token, "json");
}

export async function updateMyLocation(token: string, request: UpdateLocationRequest): Promise<UserLocationResponse> {
    return authenticatedRequest("/me/location", "PUT", token, "json", request);
}
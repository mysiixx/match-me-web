import { authenticatedRequest } from "./request";

export interface UserSummaryDto {
    id: number;
    displayName: string;
    archetype: string;
    profilePictureUrl: string | null;
    city: string;
}

export interface ConnectionWithUserResponse {
    id: number;
    user: UserSummaryDto;
    status: "PENDING" | "ACCEPTED" | "REJECTED";
    createdAt: string;
}

export function requestConnection(token: string, targetUserId: number) {
    return authenticatedRequest("/connections", "POST", token, "json", { targetUserId });
}

export async function getConnections(token: string): Promise<ConnectionWithUserResponse[]> {
    return authenticatedRequest("/connections", "GET", token, "json");
}

export async function getIncomingRequests(token: string): Promise<ConnectionWithUserResponse[]> {
    return authenticatedRequest("/connections/requests", "GET", token, "json");
}

export async function getSentRequests(token: string): Promise<ConnectionWithUserResponse[]> {
    return authenticatedRequest("/connections/requests/sent", "GET", token, "json");
}

export async function acceptRequest(token: string, connectionId: number) {
    return authenticatedRequest(`/connections/${connectionId}`, "PATCH", token, "json", { status: "ACCEPTED" });
}

export async function declineRequest(token: string, connectionId: number) {
    return authenticatedRequest(`/connections/${connectionId}`, "PATCH", token, "json", { status: "REJECTED" });
}

export async function removeConnection(token: string, connectionId: number) {
    return authenticatedRequest(`/connections/${connectionId}`, "DELETE", token, "json");
}
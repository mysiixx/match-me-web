import { authenticatedRequest } from "./request";

export type ConnectionResponse = {
    id: number;
};


export function requestConnection(token: string, targetUserId: number) {
    return authenticatedRequest("/connections", "POST", token, "json", { targetUserId });
}

export async function getConnections(token: string): Promise<ConnectionResponse[]> {
    return authenticatedRequest("/connections", "GET", token, "json");
}

export async function getIncomingRequests(token: string): Promise<ConnectionResponse[]> {
    return authenticatedRequest("/connections/requests", "GET", token, "json");
}

export async function getSentRequests(token: string): Promise<ConnectionResponse[]> {
    return authenticatedRequest("/connections/requests/sent", "GET", token, "json");
}

export async function acceptRequest(token: string, targetUserId: number) {
    return authenticatedRequest(`/connections/${targetUserId}`, "PATCH", token, "json", { status: "ACCEPTED" });
}

export async function declineRequest(token: string, targetUserId: number) {
    return authenticatedRequest(`/connections/${targetUserId}`, "PATCH", token, "json", { status: "REJECTED" });
}

export async function removeConnection(token: string, targetUserId: number) {
    return authenticatedRequest(`/connections/${targetUserId}`, "DELETE", token, "json");
}
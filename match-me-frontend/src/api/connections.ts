import { authenticatedRequest } from "./request";

export function requestConnection(token: string, targetUserId: number) {
    return authenticatedRequest("/connections", "POST", token, "json", { targetUserId });
}
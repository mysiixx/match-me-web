import { authenticatedRequest } from './request';

export async function getProfile(token: string, id: number) {
    return authenticatedRequest("/users/" + id + "/profile", "GET", token, "json");
}
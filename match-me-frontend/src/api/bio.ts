import { authenticatedRequest } from './request';

export async function getUserBio(token: string, id: number) {
    return authenticatedRequest(`/users/${id}/bio`, "GET", token, "json");
}

export async function getMyBio(token: string) {
    return authenticatedRequest("/me/bio", "GET", token, "json");
}
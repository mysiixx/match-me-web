import { authenticatedRequest } from './request';

export async function getRecommendations(token: string) {
    return authenticatedRequest("/recommendations", "GET", token, "json");
}

export async function dismissRecommendation(token: string, id: number) {
    return authenticatedRequest("/recommendations/" + id + "/dismiss", "POST", token, "blob");
}
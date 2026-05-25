import { authenticatedRequest } from './request';

export type RecommendationsResponse = {
    id: number;
    score: number;
}[]

export async function getRecommendations(token: string): Promise<RecommendationsResponse> {
    return authenticatedRequest("/recommendations", "GET", token, "json");
}

export async function dismissRecommendation(token: string, id: number) {
    return authenticatedRequest("/recommendations/" + id + "/dismiss", "POST", token, "blob");
}
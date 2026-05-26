import { authenticatedRequest } from './request';

export type RecommendationsResponse = {
    id: number;
}[];

export type RecommendationsScoreResponse = {
    score: number;
};


export async function getRecommendations(token: string): Promise<RecommendationsResponse> {
    return authenticatedRequest("/recommendations", "GET", token, "json");
}

export async function getScore(token: string, recommendedUserId: number): Promise<RecommendationsScoreResponse> {
    return authenticatedRequest(`/recommendations/${recommendedUserId}/score`, "GET", token, "json");
}

export async function dismissRecommendation(token: string, id: number) {
    return authenticatedRequest("/recommendations/" + id + "/dismiss", "POST", token, "blob");
}
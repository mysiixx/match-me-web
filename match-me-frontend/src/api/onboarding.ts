import type {OnboardingStatus} from "../types/OnboardingTypes.ts";
import {authenticatedRequest} from "./request.ts";

export const getMyOnboardingStatus = async (token: string): Promise<OnboardingStatus> => {

    return await authenticatedRequest(
        `/me/onboarding-status`,
        "GET",
        token,
        "json"
    )
}
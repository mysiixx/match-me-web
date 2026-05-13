import type {OnboardingStatus} from "../../types/OnboardingTypes.ts";
import {createContext} from "react";

export type OnboardingContextType = {
    isOnboardingLoading: boolean,
    onboardingStatus: OnboardingStatus | null,
    isOnboardingComplete: boolean,
    refreshOnboardingStatus: () => Promise<void>;
}

export const OnboardingContext = createContext<OnboardingContextType | null>(null);

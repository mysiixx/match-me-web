import {useContext} from "react";
import {OnboardingContext} from "./OnboardingContext.tsx";

export const useOnboarding = () => {
    const onboardingContext = useContext(OnboardingContext);
    if (!onboardingContext) throw new Error("useOnboarding must be used within OnboardingProvider");

    return onboardingContext;
}
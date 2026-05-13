import {type ReactNode, useEffect, useState} from "react";
import {useAuth} from "../auth/UseAuth.tsx";
import type {OnboardingStatus} from "../../types/OnboardingTypes.ts";
import {getMyOnboardingStatus} from "../../api/onboarding.ts";
import {OnboardingContext} from "./OnboardingContext.tsx";

function OnboardingProvider({children}: { children: ReactNode }) {
    const token = useAuth().token;
    const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
    const [isOnboardingLoading, setIsOnboardingLoading] = useState(true);
    const isOnboardingComplete =
        onboardingStatus?.profileComplete === true &&
        onboardingStatus?.bioComplete === true;
    useEffect(() => {
        if (token === null) {
            setOnboardingStatus(null);
            setIsOnboardingLoading(false);
            return;
        }
        let isActive = true;
        const getOnboardingStatus = async (token: string) => {
            if (!isActive) return;
            setIsOnboardingLoading(true);
            try {
                const onboardingStatus = await getMyOnboardingStatus(token);
                if (isActive) {
                    setOnboardingStatus(onboardingStatus);
                }
            } catch (error) {
                if (isActive) {
                    setOnboardingStatus(null);
                }
                if (error instanceof Error) {
                    console.log(error.message);
                } else {
                    console.log("Unknown Error");
                }
            } finally {
                if (isActive) {
                    setIsOnboardingLoading(false);
                }
            }
        }

        getOnboardingStatus(token);

        return () => {
            isActive = false;
        };

    }, [token]);

    const refreshOnboardingStatus = async () => {
        if (token === null) {
            return;
        }
        try {
            const onboardingStatus = await getMyOnboardingStatus(token);
            setOnboardingStatus(onboardingStatus);
        } catch (error) {
            if (error instanceof Error) {
                console.log(error.message);
            } else {
                console.log("Unknown Error");
            }
        }
    }

    return (
        <OnboardingContext value={{
            isOnboardingLoading,
            onboardingStatus,
            isOnboardingComplete,
            refreshOnboardingStatus
        }}>
            {children}
        </OnboardingContext>
    )
}

export default OnboardingProvider;

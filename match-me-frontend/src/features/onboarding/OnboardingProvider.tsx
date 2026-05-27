import {type ReactNode, useEffect, useState} from "react";
import {useAuth} from "../auth/UseAuth.tsx";
import type {OnboardingStatus} from "../../types/OnboardingTypes.ts";
import {getMyOnboardingStatus} from "../../api/onboarding.ts";
import {OnboardingContext} from "./OnboardingContext.tsx";

function OnboardingProvider({children}: { children: ReactNode }) {
    const accessToken = useAuth().accessToken;
    const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
    const [isOnboardingLoading, setIsOnboardingLoading] = useState(true);
    const isOnboardingComplete =
        onboardingStatus?.profileComplete === true &&
        onboardingStatus?.bioComplete === true;
    useEffect(() => {
        if (accessToken === null) {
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

        getOnboardingStatus(accessToken);

        return () => {
            isActive = false;
        };

    }, [accessToken]);

    const refreshOnboardingStatus = async () => {
        if (accessToken === null) {
            return;
        }
        try {
            const onboardingStatus = await getMyOnboardingStatus(accessToken);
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

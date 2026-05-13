import {useOnboarding} from "../../features/onboarding/useOnboarding.ts";
import {Navigate, Outlet} from "react-router-dom";

const RequireOnboardingComplete = () => {
    const onboarding = useOnboarding();
    if (onboarding.isOnboardingLoading) {
        return <p>Loading...</p>;
    }
    if (onboarding.isOnboardingComplete) {
        return <Outlet/>;
    }
    return <Navigate to="/profile" replace/>;
}
export default RequireOnboardingComplete;
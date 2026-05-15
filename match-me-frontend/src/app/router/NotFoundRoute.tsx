import NotFoundPage from "../../pages/not-found/NotFoundPage.tsx";
import { useAuth } from "../../features/auth/UseAuth.tsx";
import OnboardingProvider from "../../features/onboarding/OnboardingProvider.tsx";
import AuthenticatedShell from "../../components/layout/AuthenticatedShell.tsx";

function NotFoundRoute() {
    const { isAuthenticated, isAuthLoading } = useAuth();

    if (isAuthLoading) {
        return <p>Loading session...</p>;
    }

    if (!isAuthenticated) {
        return <NotFoundPage />;
    }

    return (
        <OnboardingProvider>
            <AuthenticatedShell>
                <NotFoundPage />
            </AuthenticatedShell>
        </OnboardingProvider>
    );
}

export default NotFoundRoute;
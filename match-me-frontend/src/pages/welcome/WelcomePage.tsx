import PublicWelcome from './components/PublicWelcome';
import AuthenticatedWelcome from './components/AuthenticatedWelcome';

import { useAuth } from '../../features/auth/UseAuth';
import OnboardingProvider from '../../features/onboarding/OnboardingProvider';

function WelcomePage() {
    const auth = useAuth();

    return auth.isAuthenticated ?
        <OnboardingProvider>
            <AuthenticatedWelcome />
        </OnboardingProvider> :
        <PublicWelcome />
}

export default WelcomePage;
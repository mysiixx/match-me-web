import PublicWelcome from './components/PublicWelcome';
import AuthenticatedWelcome from './components/AuthenticatedWelcome';

import { useAuth } from '../../features/auth/UseAuth';

function WelcomePage() {
    const auth = useAuth();

    return auth.isAuthenticated ?
        <AuthenticatedWelcome /> :
        <PublicWelcome />
}

export default WelcomePage;
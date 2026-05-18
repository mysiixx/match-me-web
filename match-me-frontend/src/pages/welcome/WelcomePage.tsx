import { useState } from 'react';

import PublicWelcome from './components/PublicWelcome';
import AuthenticatedWelcome from './components/AuthenticatedWelcome';

// TODO: Implement useAuth with loggedIn
function WelcomePage() {
    const { loggedIn, setLoggedIn }: boolean = useState(false);

    return loggedIn ?
        <AuthenticatedWelcome /> :
        <PublicWelcome />
}

export default WelcomePage;
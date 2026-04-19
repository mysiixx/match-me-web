import {Navigate, Outlet} from "react-router-dom";

import {useAuth} from "../../features/auth/UseAuth.tsx";

function ProtectedRoute() {
    const auth = useAuth();
    // Wait for the initial auth bootstrap before deciding whether to redirect.
    if (auth.isAuthLoading) {
        return <p>Loading session...</p>;
    }

    // Read auth state from context instead of checking localStorage directly.
    if (auth.isAuthenticated)
        return <Outlet />

    // Redirect unauthenticated users away from protected pages.
    return <Navigate to="/login" replace />;
}
export default ProtectedRoute;

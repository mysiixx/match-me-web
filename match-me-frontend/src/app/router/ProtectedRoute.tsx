import {Navigate, Outlet} from "react-router-dom";

import {useAuth} from "../../features/auth/UseAuth.tsx";

function ProtectedRoute() {
    const auth = useAuth();
    // Read auth state from context instead of checking localStorage directly.
    const isAuthenticated = auth.isAuthenticated;

    if (isAuthenticated)
        return <Outlet />

    // Redirect unauthenticated users away from protected pages.
    return <Navigate to="/login" replace />;
}
export default ProtectedRoute;

import {Navigate, Outlet} from "react-router-dom";

function ProtectedRoute() {
    const isAuthenticated = true;

    if (isAuthenticated)
        return <Outlet />

    return <Navigate to="/login" replace />;
}
export default ProtectedRoute;
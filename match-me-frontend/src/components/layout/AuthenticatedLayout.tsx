
import {Outlet} from "react-router-dom";
import AuthenticatedShell from "./AuthenticatedShell.tsx";

export default function AuthenticatedLayout() {

    return (
        <AuthenticatedShell>
            <Outlet />
        </AuthenticatedShell>
    );
}
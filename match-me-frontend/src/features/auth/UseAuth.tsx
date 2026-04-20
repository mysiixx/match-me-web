import {useContext} from "react";
import {AuthContext} from "./AuthContext.tsx";


export const useAuth = () => {
    const authContext = useContext(AuthContext);
    // Fail fast if the hook is used outside AuthProvider.
    if (!authContext) throw new Error("useAuth must be used within AuthProvider");
    return authContext
}

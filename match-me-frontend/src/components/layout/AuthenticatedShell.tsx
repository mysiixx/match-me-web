import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import TopNav from "./TopNav.tsx";
import { useLocation } from "react-router-dom";

function AuthenticatedShell({ children }: { children: ReactNode }) {
    const location = useLocation();
    const chatsPage = location.pathname.startsWith("/chats");

    return (
        <Box sx={{ display: "flex", flex: 1, flexDirection: "column", ...(chatsPage ? { height: "98dvh" } : {}) }}>
            <TopNav />
            <Box sx={{ display: "flex", flex: 1, minHeight: 0 }}>
                {children}
            </Box>
        </Box>
    );
}

export default AuthenticatedShell;
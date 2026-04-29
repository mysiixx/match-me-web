import Box from "@mui/material/Box";
import TopNav from "./TopNav.tsx";
import {Outlet, useLocation} from "react-router-dom";

export default function AuthenticatedLayout() {
    const location = useLocation();
    const chatsPage = location.pathname.startsWith("/chats");

    return (
        <Box sx={{ display: "flex", flex: 1, flexDirection: "column", ...chatsPage ? {height: "98dvh"}: {}}}>
            {/*<style>{'* {outline: 1px solid red;}'}</style>*/}
            <TopNav></TopNav>
            <Box sx={{display: "flex", flex: 1, minHeight: 0}}>
                <Outlet/>
            </Box>
        </Box>
    );
}
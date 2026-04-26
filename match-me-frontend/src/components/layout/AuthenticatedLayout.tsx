import Box from "@mui/material/Box";
import TopNav from "./TopNav.tsx";
import { Outlet } from "react-router-dom";

export default function AuthenticatedLayout(){
    return (
        <Box sx={{minHeight: "98dvh", display: "flex", flexDirection: "column" }}>
            {/*<style>{'* {outline: 1px solid red;}'}</style>*/}
            <TopNav></TopNav>
            <Box sx={{ flex: 1, display: "flex", minHeight: 0 }}>
                <Outlet />
            </Box>
        </Box>
    );
}
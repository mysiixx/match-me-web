import Box from "@mui/material/Box";
import TopNav from "./TopNav.tsx";
import { Outlet } from "react-router-dom";

export default function AuthenticatedLayout(){
    return (
        <Box>
            <TopNav></TopNav>
            <Box>
                <Outlet />
            </Box>
        </Box>
    );
}
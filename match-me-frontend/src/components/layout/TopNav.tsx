import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Box from "@mui/material/Box";
import ProfileMenu from "./ProfileMenu.tsx";
import {NavLink} from "react-router-dom";
import Badge from "@mui/material/Badge";
import { useEffect, useState } from "react";
import { useAuth } from "../../features/auth/UseAuth";
import { getIncomingRequests } from "../../api/connections";

export default function TopNav() {

    const { accessToken } = useAuth();
    const [pendingCount, setPendingCount] = useState(0);

    // Fetch incoming requests to get the count
    useEffect(() => {
        async function fetchRequests() {
            if (!accessToken) return;
            try {
                const requests = await getIncomingRequests(accessToken);
                setPendingCount(requests.length);
            } catch (error) {
                console.error("Failed to fetch incoming requests", error);
            }
        }

        void fetchRequests();

        window.addEventListener('refresh-connections', fetchRequests);

        return () => {
            window.removeEventListener('refresh-connections', fetchRequests);
        };

    }, [accessToken]);

    return (
        <Box sx={{display: "flex", alignItems: "center", justifyContent: "center", columnGap:{ xs: 1, sm: "5%"}}}>
            <Box sx={{display: "flex", alignItems: "center", whiteSpace: "nowrap"}}>
                <Link component={NavLink} to="/"><img height={48} alt="Archetype Match logo" src="/logo.png"/></Link>
                <Button component={NavLink} to="/" variant="text" sx={ (theme) => ({
                    ...theme.typography.h3,
                    textTransform: 'none',
                    display: {xs: 'none', sm: 'block'},
                    color: "DarkCyan",
                    fontSize:"1.3em"
                })}>Archetype
                    Match</Button>
            </Box>
            <Button component={NavLink} to="/discovery">
                Discovery
            </Button>
            <Button component={NavLink} to="/friends">
                <Badge
                    badgeContent={pendingCount}
                    color="error"
                    sx={{ '& .MuiBadge-badge': { right: -12, top: 2 } }}
                >
                Friends
                </Badge>
            </Button>
            <Button component={NavLink} to="/chats">
                Chats
            </Button>
            <ProfileMenu></ProfileMenu>
        </Box>
    );
}

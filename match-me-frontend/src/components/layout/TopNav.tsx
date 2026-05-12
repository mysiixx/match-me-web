import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Box from "@mui/material/Box";
import ProfileMenu from "./ProfileMenu.tsx";
import {NavLink} from "react-router-dom";

export default function TopNav() {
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
                Friends
            </Button>
            <Button component={NavLink} to="/chats">
                Chats
            </Button>
            <ProfileMenu></ProfileMenu>
        </Box>
    );
}

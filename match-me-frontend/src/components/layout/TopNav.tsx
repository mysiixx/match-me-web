import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Box from "@mui/material/Box";
import ProfileMenu from "./ProfileMenu.tsx";

export default function TopNav() {
     return (
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "5%"}}>
            <Link href="./"><img height={48} alt="Archetype Match logo" src="./logo.png" /></Link>
            <Button href="./friends">
                Friends
            </Button>
            <Button href="./chats">
                Chats
            </Button>
            <ProfileMenu></ProfileMenu>
        </Box>
    );
}

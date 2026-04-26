import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import ChatLabel from "./ChatLabel.tsx";

function ChatsList() {
    return (
        <Box sx={{ flex: 1, display: "flex", minHeight: 0, flexDirection:"column"}}>
            <Typography variant="h4">Chats</Typography>
            <ChatLabel></ChatLabel>
        </Box>

    );
}

export default ChatsList;
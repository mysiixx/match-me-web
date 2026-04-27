import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import ChatLabel from "./ChatLabel.tsx";

function ChatsList() {
    return (
        <Box sx={{ flex: 1, display: "flex", minHeight: 0, flexDirection:"column", rowGap: 1}}>
            <Typography variant="h4" sx={{ bgcolor: "primary.light", padding: 2}}>Chats</Typography>
            <ChatLabel></ChatLabel>
        </Box>

    );
}

export default ChatsList;
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { Message } from "../../../features/chat/chatTypes";

interface MessageBubbleProps {
    message: Message
}

function MessageBubble({message}: MessageBubbleProps) {
    return (
        <Box sx={{padding: 2, display: "flex", justifyContent: "flex-start"}}>
            <Paper sx={{padding: 2, borderRadius: 3}}>
                <Typography>{message.content}</Typography>
            </Paper>
        </Box>
    );
}

export default MessageBubble;
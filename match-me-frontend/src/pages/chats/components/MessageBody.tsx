import MessageBubble from "./MessageBubble.tsx";
import Box from "@mui/material/Box";


function MessageBody() {
    return (
        <Box sx={{height: "100%", overflowY: "scroll"}}>
            <MessageBubble></MessageBubble>
        </Box>

    );
}

export default MessageBody;
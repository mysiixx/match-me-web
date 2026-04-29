import MessageBubble from "./MessageBubble.tsx";
import Box from "@mui/material/Box";


function MessageBody() {
    const messages = [];

    function loadMessages() {
        for (let i = 0; i < 50; i++) {
            messages.push(<MessageBubble key={i}></MessageBubble>);
        }
    }
    loadMessages();

    return (
        <Box
            sx={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                overflowX: "hidden",
            }}
        >
            {messages}
            <MessageBubble></MessageBubble>
        </Box>

    );
}

export default MessageBody;

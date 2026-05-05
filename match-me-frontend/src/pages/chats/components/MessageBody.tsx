import MessageBubble from "./MessageBubble.tsx";
import Box from "@mui/material/Box";
import {useEffect, type JSX} from "react";


function MessageBody() {
    const messages : JSX.Element[] = [];

    function loadMessages() {
        for (let i = 0; i < 50; i++) {
            messages.push(<MessageBubble key={i}></MessageBubble>);
        }
    }
    loadMessages();

    useEffect(() => {
        const messagesContainer = document.getElementById("messages-container");
        if (messagesContainer) messagesContainer.scrollTop = messagesContainer?.scrollHeight;
    }, []);

    return (
        <Box id="messages-container"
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

import MessageBubble from "./MessageBubble.tsx";
import Box from "@mui/material/Box";
import { useEffect, useState } from "react";
import { useAuth } from "../../../features/auth/UseAuth.tsx";
import { getMessages } from "../../../api/chats.ts";
import type { Message, Messages } from "../../../features/chat/chatTypes.ts";

interface MessageBodyProps {
    selectedChatId: string
}

function MessageBody({ selectedChatId }: MessageBodyProps) {
    const token = useAuth().token;
    const [messages, setMessages] = useState<Message[]>([]);



    useEffect(() => {
        async function loadMessages() {
            const newMessages: Messages | undefined = await getMessages(token, parseInt(selectedChatId), 0, 20);
            if (newMessages != undefined) {
                setMessages(newMessages.messages);
            }

        }
        loadMessages();
    }, [selectedChatId, token]);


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
            {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
            ))}
        </Box>

    );
}

export default MessageBody;

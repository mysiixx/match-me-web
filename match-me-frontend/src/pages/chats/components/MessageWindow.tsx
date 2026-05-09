import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";
import type { ChatSummary } from "../../../features/chat/chatTypes.ts";
import {useEffect, useState} from "react";
import type {Message} from "../../../features/chat/chatTypes.ts";
import {useRealtime} from "../../../features/realtime/useRealtime.ts";
import {useAuth} from "../../../features/auth/UseAuth.tsx";


interface MessageWindowProps {
    selectedChatId?: string,
    chat?: ChatSummary,
    onBack: () => void
}

function MessageWindow({onBack, chat, selectedChatId}: MessageWindowProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const { addEventListener } = useRealtime();
    const userId = useAuth().userSummary?.id;

    useEffect(() => {
        if (!selectedChatId) return;

        const chatId = Number(selectedChatId);

        return addEventListener((event) => {
            if (event.type !== "message.sent") return;
            if (event.payload.chatId !== chatId) return;

            const incoming = event.payload.message;
            setMessages(prev => {
                if (incoming.senderId === userId) return prev;
                if (prev.some(message => message.id === incoming.id)) {
                    return prev;
                }
                return [
                    ...prev,
                    {
                        id: incoming.id,
                        senderId: incoming.senderId,
                        content: incoming.content,
                        sentAt: incoming.sentAt,
                        readAt: incoming.readAt,
                    },
                ];
            });
        });
    }, [selectedChatId, addEventListener, userId]);

    if (!selectedChatId) return null;

    return (
        <Paper
            sx={{
                flex: 1,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
                overflow: "hidden",
            }}
        >
            <MessageHeader onBack={onBack} chat={chat}></MessageHeader>
            <MessageBody
                selectedChatId={selectedChatId}
                messages={messages}
                setMessages={setMessages}
            ></MessageBody>
            <MessageInput
                selectedChatId={selectedChatId}
                setMessages={setMessages}
            ></MessageInput>
        </Paper>
    );
}

export default MessageWindow;

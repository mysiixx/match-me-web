import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";
import type { ChatSummary } from "../../../features/chat/chatTypes.ts";


interface MessageWindowProps {
    selectedChatId?: string,
    chat?: ChatSummary,
    onBack: () => void
}

function MessageWindow({onBack, chat, selectedChatId}: MessageWindowProps) {
    if (!selectedChatId) return;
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
            <MessageBody selectedChatId={selectedChatId}></MessageBody>
            <MessageInput selectedChatId={selectedChatId}></MessageInput>
        </Paper>
    );
}

export default MessageWindow;

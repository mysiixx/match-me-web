import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";


interface MessageWindowProps {
    selectedChatId: string,
    onBack: () => void
}

function MessageWindow({onBack, selectedChatId}: MessageWindowProps) {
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
            <MessageHeader onBack={onBack} selectedChatId={selectedChatId}></MessageHeader>
            <MessageBody selectedChatId={selectedChatId}></MessageBody>
            <MessageInput selectedChatId={selectedChatId}></MessageInput>
        </Paper>
    );
}

export default MessageWindow;

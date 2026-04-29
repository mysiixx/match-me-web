import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";


interface MessageWindowProps {
    selectedChatId?: string | undefined,
    onBack?: () => void
}

function MessageWindow({onBack, selectedChatId}: MessageWindowProps) {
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
            <MessageBody></MessageBody>
            <MessageInput></MessageInput>
        </Paper>
    );
}

export default MessageWindow;

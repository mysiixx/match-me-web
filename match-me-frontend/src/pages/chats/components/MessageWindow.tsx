import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";


interface MessageWindowProps {
    onChatSelect?: (chatId: number | null) => void,
    selectedChatId?: number | null
}

function MessageWindow({onChatSelect, selectedChatId}: MessageWindowProps) {
    return (
        <Paper sx={{flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden"}}>
            <MessageHeader onChatSelect={onChatSelect} selectedChatId={selectedChatId}></MessageHeader>
            <MessageBody></MessageBody>
            <MessageInput></MessageInput>
        </Paper>
    );
}

export default MessageWindow;
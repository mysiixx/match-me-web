import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";

function MessageWindow() {
    return (
        <Paper sx={{flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden"}}>
            <MessageHeader></MessageHeader>
            <MessageBody></MessageBody>
            <MessageInput></MessageInput>
        </Paper>
    );
}

export default MessageWindow;
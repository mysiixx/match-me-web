import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";

function MessageWindow() {
    return (
        <Paper sx={{flex: 1, display: "flex", flexDirection: "column", minHeight: 0, padding: 2}}>
            <MessageHeader></MessageHeader>
            {/*<MessageBody></MessageBody>
            <MessageFooter></MessageFooter>*/}
        </Paper>
    );
}

export default MessageWindow;
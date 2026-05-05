import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import SendIcon from '@mui/icons-material/Send';
import { useState, type MouseEvent, type SubmitEvent } from "react";
import { sendMessage } from "../../../api/chats";
import { useAuth } from "../../../features/auth/UseAuth";

interface MessageInputProps {
    selectedChatId: string
}

function MessageInput({ selectedChatId }: MessageInputProps) {
    const [message, setMessage] = useState("");
    const token = useAuth().token;



    function handleSubmit(event: SubmitEvent | MouseEvent) {
        event?.preventDefault();
        sendMessage(token, selectedChatId, message);
        setMessage("");
        return;
    }

    return (
        <Box
            component="form"
            sx={{
                '& > :not(style)': { m: 1, width: '100%' },
                display: "flex",
                marginTop: "auto",
                flexShrink: 0,
            }}
            noValidate
            autoComplete="off"
            onSubmit={handleSubmit}
        >
            <TextField id="message-input"
                label=""
                variant="filled"
                value={message}
                onChange={(event) => setMessage(event.target.value)} />
            <Button onClick={handleSubmit} sx={{ maxWidth: "40px" }} variant="outlined">
                <SendIcon />

            </Button>
        </Box>
    );
}

export default MessageInput;

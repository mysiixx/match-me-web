import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import SendIcon from '@mui/icons-material/Send';
import type {MouseEvent, SubmitEvent} from "react";


function MessageInput() {
    const handleSubmit = (event: SubmitEvent | MouseEvent ) => {
        event?.preventDefault()
        document.getElementById("message").value = "";
        return;
    }

    return (
        <Box
            component="form"
            sx={{
                '& > :not(style)': {m: 1, width: '100%'},
                display: "flex",
                marginTop: "auto",
                flexShrink: 0,
            }}
            noValidate
            autoComplete="off"
            onSubmit={handleSubmit}
        >
            <TextField id="message" label="" variant="filled"/>
            <Button onClick={handleSubmit} sx={{maxWidth: "40px"}} variant="outlined">
                <SendIcon/>
            </Button>
        </Box>
    );
}

export default MessageInput;

import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import SendIcon from '@mui/icons-material/Send';

function MessageInput() {
    return (
        <Box
            component="form"
            sx={{ '& > :not(style)': { m: 1, width: '100%' }, display: "flex", marginTop: "auto" }}
            noValidate
            autoComplete="off"
        >
            <TextField id="message" label="" variant="filled" />
            <Button sx={{ maxWidth: "40px"}} variant="outlined" >
                <SendIcon />
            </Button>
        </Box>
    );
}

export default MessageInput;
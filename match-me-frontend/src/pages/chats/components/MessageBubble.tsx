import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";


function MessageBubble() {
    return (
        <Box sx={{padding: 2, display: "flex", justifyContent: "flex-start"}}>
            <Paper sx={{padding: 2, borderRadius: 3}}>
                <Typography>"Single Message"</Typography>
            </Paper>
        </Box>
    );
}

export default MessageBubble;
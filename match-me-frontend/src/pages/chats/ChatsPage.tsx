import ChatsList from "./components/ChatsList.tsx";
import MessageWindow from "./components/MessageWindow.tsx";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import useMediaQuery from "@mui/material/useMediaQuery";
import {useTheme} from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import {useState} from "react";

function ChatsPage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
    const [selectedChatId, setSelectedChatId] = useState<number | null>(null);

    const handleChatSelect = (chatId: number | null) => {
        setSelectedChatId(chatId);
    };

    return (
        <Container fixed sx={{flex: 1, display: "flex", marginTop: 2}}>
            {!isMobile && (
                <Grid container spacing={2} sx={{flex: 1, display: "flex"}}>
                    <Grid size={4} sx={{display: "flex"}}>
                        <ChatsList onChatSelect={handleChatSelect}/>
                    </Grid>
                    <Grid size={8} sx={{display: "flex"}}>
                        <MessageWindow onChatSelect={handleChatSelect} selectedChatId={selectedChatId}/>
                    </Grid>
                </Grid>
            )}
            {isMobile && (
                <Paper sx={{flex: 1, display: "flex", overflow: "hidden"}}>
                    {selectedChatId == null && (
                        <ChatsList onChatSelect={handleChatSelect}/>
                    )}
                    {selectedChatId != null && (
                        <MessageWindow onChatSelect={handleChatSelect} selectedChatId={selectedChatId}/>
                    )}

                </Paper>
            )}
        </Container>
    );
}

export default ChatsPage;
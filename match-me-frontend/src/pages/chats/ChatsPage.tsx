import ChatsList from "./components/ChatsList.tsx";
import MessageWindow from "./components/MessageWindow.tsx";
import {Container, Grid} from "@mui/material";

function ChatsPage() {
    return (
        <Container fixed sx={{ flex: 1, display: "flex", marginTop: 2}}>
            <Grid container spacing={2} sx={{ flex: 1, display: "flex"}}>
                <Grid size={4} sx={{ display: "flex"}}>
                    <ChatsList ></ChatsList>
                </Grid>
                <Grid size={8} sx={{ display: "flex"}}>
                    <MessageWindow></MessageWindow>
                </Grid>
            </Grid>
        </Container>

    );
}

export default ChatsPage;
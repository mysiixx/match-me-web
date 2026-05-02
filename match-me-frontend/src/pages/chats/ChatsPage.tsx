import ChatsList from "./components/ChatsList.tsx";
import MessageWindow from "./components/MessageWindow.tsx";
import Container from "@mui/material/Container";
import useMediaQuery from "@mui/material/useMediaQuery";
import {useTheme} from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import {useNavigate, useParams} from "react-router-dom";
import Box from "@mui/material/Box";
import {getChats} from "../../api/chats.ts";
import {useAuth} from "../../features/auth/UseAuth.tsx";
import {useEffect, useState} from "react";
import type {ChatSummary} from "../../features/chat/chatTypes.ts";
import Button from "@mui/material/Button";
import {updateUserOnlineStatus} from "../../features/chat/chatPresence.ts";

function ChatsPage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
    const navigate = useNavigate();
    const selectedChatId = useParams().chatId;
    const token = useAuth().token;
    const [chats, setChats] = useState<ChatSummary[]>([]);
    const [online, setOnline] = useState(false);

    const handleChatSelect = (chatId: string) => {
        navigate(`/chats/${chatId}`)
    };

    const handleBack = () => {
        navigate("/chats");
    };

    useEffect(() => {
        async function loadChats(token) {
            setChats(await getChats(token));
        }
        loadChats(token);

    }, []);


    function toggleOnline() {
        if (online) {
            setChats(updateUserOnlineStatus(chats, 155, false));
            setOnline(false);
        }
        else {
            setChats(updateUserOnlineStatus(chats, 155, true));
            setOnline(true);
        }

    }

    return (
        <Container
            fixed
            sx={{
                flex: 1,
                height: "100%",
                minHeight: 0,
                display: "flex",
                overflow: "hidden",
                py: 2,
            }}
        >
            <Button onClick={toggleOnline}>on/off</Button>
            {!isMobile && (
                <Box
                    sx={{
                        flex: 1,
                        height: "100%",
                        minHeight: 0,
                        display: "flex",
                        gap: 2,
                        overflow: "hidden",
                    }}
                >
                    <Box
                        sx={{
                            flex: "0 0 30%",
                            minWidth: 0,
                            minHeight: 0,
                            display: "flex",
                            overflow: "hidden",
                        }}
                    >
                        <ChatsList onChatSelect={handleChatSelect} chatsList={chats}/>
                    </Box>
                    <Box
                        sx={{
                            flex: "1 1 70%",
                            minWidth: 0,
                            minHeight: 0,
                            display: "flex",
                            overflow: "hidden",
                        }}
                    >
                        <MessageWindow onBack={handleBack} selectedChatId={selectedChatId}/>
                    </Box>
                </Box>
            )}
            {isMobile && (
                <Paper
                    sx={{
                        flex: 1,
                        height: "100%",
                        minHeight: 0,
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                    }}
                >
                    {selectedChatId == undefined && (
                        <ChatsList onChatSelect={handleChatSelect} chatsList={chats}/>
                    )}
                    {selectedChatId != undefined && (
                        <MessageWindow onBack={handleBack} selectedChatId={selectedChatId}/>
                    )}

                </Paper>
            )}
        </Container>
    );
}

export default ChatsPage;

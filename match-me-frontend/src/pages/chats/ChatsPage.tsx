import ChatsList from "./components/ChatsList.tsx";
import MessageWindow from "./components/MessageWindow.tsx";
import Container from "@mui/material/Container";
import useMediaQuery from "@mui/material/useMediaQuery";
import {useTheme} from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import {useNavigate, useParams} from "react-router-dom";
import Box from "@mui/material/Box";
import {getChats, getChatsPresence} from "../../api/chats.ts";
import {useAuth} from "../../features/auth/UseAuth.tsx";
import {useEffect, useState} from "react";
import type {ChatSummary} from "../../features/chat/chatTypes.ts";
import {useRealtime} from "../../features/realtime/useRealtime.ts";

function ChatsPage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const navigate = useNavigate();
    const selectedChatId = useParams().chatId;
    const accessToken: string | null = useAuth().accessToken;
    const [chats, setChats] = useState<ChatSummary[]>([]);
    const { seedUsers, setUserPresence, subscribeToChat, addEventListener } = useRealtime();
    const selectedChat = chats.find((chat) => chat.id.toString() === selectedChatId);

    const handleChatSelect = (chatId: string) => {
        navigate(`/chats/${chatId}`)
    };

    const handleBack = () => {
        navigate("/chats");
    };

    useEffect(() => {
        async function loadChats(token: string | null) {
            const chats = await getChats(token);
            if (!chats) return;

            setChats(chats);
            seedUsers(chats.map(chat => chat.otherUserId));

            const presence = await getChatsPresence(token);
            if (presence) {
                for (const [userId, isOnline] of Object.entries(presence)) {
                    setUserPresence(Number(userId), isOnline);
                }
            }
            for (const chat of chats) {
                subscribeToChat(chat.id);
            }
        }
        void loadChats(accessToken);

    }, [accessToken, seedUsers, setUserPresence, subscribeToChat]);

    useEffect(() => {
        return addEventListener((event) => {
            if (event.type !== "chat.updated") return;

            setChats(prev =>
                prev.map(chat => {
                    if (chat.id !== event.payload.chatId) return chat;

                    return {
                        ...chat,
                        lastMessage: event.payload.lastMessage,
                        lastMessageAt: event.payload.lastMessageAt,
                        lastMessageSenderId: event.payload.lastMessageSenderId,
                        unreadCount: event.payload.unreadCount,
                    };
                })
            );
        });
    }, [addEventListener]);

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
                        <MessageWindow
                            key={selectedChatId ?? "no-chat"}
                            onBack={handleBack}
                            chat={selectedChat}
                            selectedChatId={selectedChatId}
                        />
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
                        <MessageWindow
                            key={selectedChatId ?? "no-chat"}
                            onBack={handleBack}
                            chat={selectedChat}
                            selectedChatId={selectedChatId}
                        />
                    )}

                </Paper>
            )}
        </Container>
    );
}

export default ChatsPage;

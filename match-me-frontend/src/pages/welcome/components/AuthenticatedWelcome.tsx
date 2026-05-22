import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActionArea from '@mui/material/CardActionArea';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import Logo from '../../../components/ui/Logo';
import { useAuth } from '../../../features/auth/UseAuth';
import { deriveInitials } from '../../../utils/deriveInitials';
import { getProfile } from '../../../api/profile';
import { getChats } from '../../../api/chats';
import { getIncomingRequests } from '../../../api/connections';
import { getRecommendations } from '../../../api/recommendations';

/**
 * TODO
 * - Icons for action cards?
 * - Loading screen top bar missing
 * - Handle errors when profile is not complete
 */

function AuthenticatedWelcome() {
    const auth = useAuth();
    const token = auth.token;
    
    const [displayName, setDisplayName] = useState<string | undefined>(undefined);
    const [incomingRequestCount, setIncomingRequestCount] = useState<number>(0);
    const [recommendationCount, setRecommendationCount] = useState<number>(0);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            if (!token) return;
            try {
                // Gets displayName from profile
                const profileData = await getProfile(token);
                setDisplayName(profileData.displayName);

                // Gets incomingRequestCount from incoming requests
                const inRequests = await getIncomingRequests(token);
                setIncomingRequestCount(inRequests.length);

                // Gets recommendationCount from recommendation array
                const recommendations = await getRecommendations(token);
                setRecommendationCount(recommendations.length);

                // Gets sum of unreadCount from chats array
                const chats = await getChats(token);
                const totalUnread: number = chats?.reduce((sum, chat) => sum + chat.unreadCount, 0) ?? 0;
                setUnreadCount(totalUnread);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }

        void fetchData();
    }, [token]);

    // When no data can be gathered, show a loading screen
    if (isLoading) return (
        <Box sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            "@supports (height: 100dvh)": {
                height: "100dvh"
            },
        }}>
            <CircularProgress />
        </Box>
    );

    const initials = displayName ? deriveInitials(displayName) : undefined;
    const requestText = incomingRequestCount > 0 ? "People who want to connect with you are waiting for your response" : "You don't have incoming requests";
    const recommendationText = recommendationCount > 0 ? "Fresh matches based on your profile" : "You don't have new matches";
    const unreadText = unreadCount > 0 ? "Open your chats to see what's new" : "You don't have new messages";

    return (
        <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>

            {/* Top bar */}
            <Box sx={{ borderBottom: "1px solid lightgray", display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5 }}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Logo />
                </Box>

                <Stack direction="row" spacing={1.5}>
                    <Avatar sx={{ p: 2, mb: 1.5, width: 32, height: 32, bgcolor: "lightgray", color: "text.secondary", fontSize: 12, fontWeight: 700 }}>
                        {initials}
                    </Avatar>
                    <Button onClick={() => auth.logout()} variant="outlined" size="small">Logout</Button>
                </Stack>

            </Box>

            {/* Authenticated Hero */}
            <Box sx={{ textAlign: "center", display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", my: 6 }}>
                <Typography variant="h4" gutterBottom sx={{ maxWidth: 400 }}>
                    Welcome back, {displayName}
                </Typography>
                <Typography sx={{ maxWidth: 400, mx: "auto", mb: 4 }}>
                    You have {incomingRequestCount} connection requests and {unreadCount} unread messages
                </Typography>

                <Grid container spacing={2}>
                    {[
                        { title: "My profile", body: "Edit your profile", path: "/profile" },
                        { title: "Find matches", body: "Look for new matches", path: "/discovery" },
                        { title: "Chats", body: "Open your chats", path: "/chats" },
                    ].map(card => (
                        <Grid
                            size={{ xs: 12, sm: 4, md: 4 }}
                            key={card.title}
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                borderRadius: 2,
                                cursor: "pointer",
                                transition: "-shadow 0.2s, transform 0.2s",
                                "&:hover": {
                                    boxShadow: 6,
                                    transform: "translateY(-2px)"
                                }
                            }}>
                            <Card variant="outlined" sx={{ maxWidth: 250, width: "100%", height: "100%", borderRadius: 2 }}>
                                <CardActionArea 
                                    sx={{ display: "flex", height: "inherit", alignItems: "flex-start" }}
                                    component={NavLink}
                                    to={card.path}
                                >
                                    <CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                        <Typography  variant="subtitle2" gutterBottom>
                                            {card.title}
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary" sx={{ lineHeight: 1.5 }}>
                                            {card.body}
                                        </Typography>
                                    </CardContent>
                                </CardActionArea>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>

            {/* Activity */}
            <Box sx={{ px: 3, py: 4, width: "100%", borderTop: "1px solid lightgray" }}>
                <Box sx={{ maxWidth: 800, mx: "auto" }}>
                    <Typography variant="h6" sx={{ mb: 2.5, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", fontWeight: 600 }}>
                        Your activity
                    </Typography>
                    <Grid container spacing={2}>
                        {[
                            { n: `${incomingRequestCount}`, title: "Connection requests", body: `${requestText}` },
                            { n: `${recommendationCount}`, title: "New recommendations", body: `${recommendationText}` },
                            { n: `${unreadCount}`, title: "Unread messages", body: `${unreadText}` },
                        ].map(card => (
                            <Grid size={{ xs: 12, sm: 4, md: 4 }} key={card.title} sx={{ display: "flex", justifyContent: "center" }}>
                                <Card variant="outlined" sx={{ maxWidth: 250, width: "100%", height: "100%", borderRadius: 2 }}>
                                    <CardContent>
                                        <Avatar sx={{ p: 2, mb: 1.5, width: 32, height: 32, bgcolor: "lightgray", color: "text.secondary", fontSize: 15, fontWeight: 700 }}>
                                            {card.n}
                                        </Avatar>
                                        <Typography variant="subtitle2" gutterBottom>
                                            {card.title}
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary" sx={{ lineHeight: 1.5 }}>
                                            {card.body}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Box>
        </Box>
    );
}

export default AuthenticatedWelcome;
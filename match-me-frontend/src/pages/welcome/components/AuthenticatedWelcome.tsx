import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActionArea from '@mui/material/CardActionArea';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import PersonIcon from '@mui/icons-material/Person';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ChatIcon from '@mui/icons-material/Chat';

import { useAuth } from '../../../features/auth/UseAuth';
import { getProfile } from '../../../api/profile';
import { getChats } from '../../../api/chats';
import { getIncomingRequests } from '../../../api/connections';
import { getRecommendations } from '../../../api/recommendations';
import TopNav from '../../../components/layout/TopNav';
import { useOnboarding } from '../../../features/onboarding/useOnboarding';

import type { HeroCardType } from './cardTypes';
import type { CardType } from './cardTypes';


function AuthenticatedWelcome() {
    const auth = useAuth();
    const accessToken = auth.accessToken;
    const isProfileComplete = useOnboarding().isOnboardingComplete;

    const [displayName, setDisplayName] = useState<string | undefined>(undefined);
    const [incomingRequestCount, setIncomingRequestCount] = useState<number>(0);
    const [recommendationCount, setRecommendationCount] = useState<number>(0);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            if (!accessToken) return;
            try {
                // Gets displayName from profile
                const profileData = await getProfile(accessToken);
                setDisplayName(profileData.displayName);

                if (isProfileComplete) {
                    // Gets incomingRequestCount from incoming requests
                    const inRequests = await getIncomingRequests(accessToken);
                    setIncomingRequestCount(inRequests.length);

                    // Gets recommendationCount from recommendation array
                    const recommendations = await getRecommendations(accessToken);
                    setRecommendationCount(recommendations.length);

                    // Gets sum of unreadCount from chats array
                    const chats = await getChats(accessToken);
                    const totalUnread: number = chats?.reduce((sum, chat) => sum + chat.unreadCount, 0) ?? 0;
                    setUnreadCount(totalUnread);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }

        void fetchData();
    }, [accessToken, isProfileComplete]);

    // When no data can be gathered, show a loading screen
    if (isLoading) {
        return (
            <>
                <TopNav />
                <Box sx={{
                    position: "fixed",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)"
                }}>
                    <CircularProgress />
                </Box>
            </>
        );
    }

    const heroCardData: HeroCardType[] = [
        { icon: PersonIcon, title: "My profile", body: isProfileComplete ? "Edit your profile" : "Complete your profile", path: "/profile" },
        { icon: AutoAwesomeIcon,title: "Find matches", body: "Look for new matches", path: "/discovery" },
        { icon: ChatIcon, title: "Chats", body: "Open your chats", path: "/chats" },
    ];

    const requestText = incomingRequestCount > 0 ? "People who want to connect with you are waiting for your response" : "You don't have incoming requests";
    const recommendationText = recommendationCount > 0 ? "Fresh matches based on your profile" : "You don't have new matches";
    const unreadText = unreadCount > 0 ? "Open your chats to see what's new" : "You don't have new messages";

    const activityCardData: CardType[] = [
        { n: `${incomingRequestCount}`, title: "Connection requests", body: `${requestText}` },
        { n: `${recommendationCount}`, title: "New recommendations", body: `${recommendationText}` },
        { n: `${unreadCount}`, title: "Unread messages", body: `${unreadText}` }
    ];

    return (
        <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <TopNav />

            {/* Authenticated Hero */}
            <Box sx={{ textAlign: "center", display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", py: 6, borderTop: "1px solid lightgray" }}>
                <Typography variant="h4" gutterBottom sx={{ maxWidth: 400 }}>
                    Welcome back, {displayName}
                </Typography>
                <Typography sx={{ maxWidth: 400, mx: "auto", mb: 4 }}>
                    You have {incomingRequestCount} connection requests and {unreadCount} unread messages
                </Typography>

                <Grid container spacing={2}>
                    {
                        /* 
                            If profile is complete, create all cards
                            otherwise only edit profile card
                        */
                        !isProfileComplete
                            ? createHeroCard(heroCardData[0])
                            : heroCardData.map(card =>
                                <Grid
                                    size={{ xs: 12, sm: 4, md: 4 }}
                                    key={card.title}
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        borderRadius: 2,
                                        cursor: "pointer"
                                    }}>
                                    {createHeroCard(card)}
                                </Grid>
                            )
                    }
                </Grid>
            </Box>

            {/* Activity */}
            <Box sx={{ px: 3, py: 4, width: "100%", borderTop: "1px solid lightgray" }}>
                <Box sx={{ maxWidth: 800, mx: "auto" }}>
                    <Typography variant="h6" sx={{ mb: 2.5, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", fontWeight: 600 }}>
                        Your activity
                    </Typography>
                    <Grid container spacing={2}>
                        {activityCardData.map(card => (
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

    function createHeroCard(card: HeroCardType) {
        const { icon: Icon } = card;
        
        return (
            <Card
                variant="outlined"
                sx={{
                    maxWidth: 250,
                    width: "100%",
                    height: "100%",
                    borderRadius: 2,
                    transition: "box-shadow 0.2s, transform 0.2s",
                    "&:hover": {
                        boxShadow: 6,
                        transform: "translateY(-2px)"
                    }
                }}>
                <CardActionArea
                    sx={{ display: "flex", height: "inherit", alignItems: "flex-start" }}
                    component={NavLink}
                    to={card.path}
                >
                    <CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        {Icon && <Icon />}
                        <Typography variant="subtitle2" gutterBottom>
                            {card.title}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ lineHeight: 1.5 }}>
                            {card.body}
                        </Typography>
                    </CardContent>
                </CardActionArea>
            </Card>

        );
    }
}

export default AuthenticatedWelcome;

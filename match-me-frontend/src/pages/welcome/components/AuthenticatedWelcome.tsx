import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import Logo from '../../../components/ui/Logo';
import { useAuth } from '../../../features/auth/UseAuth';
import { deriveInitials } from '../../../utils/deriveInitials';
import { getProfile } from '../../../api/profile';

import type { UserProfileType } from '../../../api/profile';

/**
 * TODO
 * - Add number of connection requests
 * - Add number of new recommendations
 * - Add number of unread messages
 */

function AuthenticatedWelcome() {
    const auth = useAuth();
    const token = auth.token;

    const [profile, setProfile] = useState<UserProfileType | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Get profile data
    useEffect(() => {
        async function fetchProfile() {
            if (!token) return;
            try {
                const data = await getProfile(token);
                setProfile(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }

        void fetchProfile();
    }, [token]);

    // When no profile data, show a loading screen
    if (isLoading) return (
        <Box sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            "@supports (height: 100dvh)": {
                height: "100dvh"
            },
            paddingBottom: "55px"
        }}>
            <CircularProgress />
        </Box>
    );

    const displayName = profile?.displayName;
    const initials = displayName ? deriveInitials(displayName) : undefined;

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

            {/* Main */}
            <Box sx={{ textAlign: "center", display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", my: 6 }}>
                <Typography variant="h4" gutterBottom sx={{ maxWidth: 400 }}>
                    Welcome back, {displayName}
                </Typography>
                <Typography sx={{ maxWidth: 400, mx: "auto", mb: 4 }}>
                    You have * connection requests and * unread messages
                </Typography>

            </Box>

            {/* Activity */}
            <Box sx={{ px: 3, py: 4, width: "100%", borderTop: "1px solid lightgray" }}>
                <Box sx={{ maxWidth: 800, mx: "auto" }}>
                    <Typography variant="h6" sx={{ mb: 2.5, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", fontWeight: 600 }}>
                        Your activity
                    </Typography>
                    <Grid container spacing={2}>
                        {[
                            { n: "0", title: "Connection requests", body: "" },
                            { n: "0", title: "New recommendations", body: "" },
                            { n: "0", title: "Unread messages", body: "" },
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
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/UseAuth";
import { getPublicProfile, type UserProfileType } from "../../api/profile";
import { createOrResumeChat } from "../../api/chats";

import {
    Container, Typography, Alert, Box, Paper, Divider, Button, Skeleton
} from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import UserAvatar from "../../components/user/UserAvatar.tsx";

function PublicProfilePage() {
    const { id } = useParams<{ id: string }>(); // Grabs the ID from the URL
    const { accessToken, userSummary } = useAuth();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [profile, setProfile] = useState<UserProfileType | null>(null);

    useEffect(() => {
        async function fetchProfile() {
            if (!accessToken || !id) return;

            try {
                const data = await getPublicProfile(accessToken, id);
                setProfile(data);
            } catch (err) {
                setError("Could not load this profile. " + (err as Error).message);
            } finally {
                setIsLoading(false);
            }
        }
        void fetchProfile();
    }, [accessToken, id]);

    const handleMessageClick = async () => {
        if (!accessToken || !profile?.id) return;

        try {
            const chat = await createOrResumeChat(accessToken, profile.id);
            if (chat && chat.id) {
                navigate(`/chats/${chat.id}`);
            }
        } catch (err) {
            console.error("Failed to open chat room.", err);
        }
    };

    if (isLoading) {
        return (
            <Container maxWidth="sm" sx={{ py: 4, textAlign: 'center' }}>
                <Skeleton variant="circular" width={120} height={120} sx={{ mx: 'auto', mb: 2 }} />
                <Skeleton variant="text" width="60%" height={40} sx={{ mx: 'auto' }} />
                <Skeleton variant="rectangular" height={100} sx={{ mt: 3 }} />
            </Container>
        );
    }

    if (error || !profile) {
        return (
            <Container maxWidth="sm" sx={{ py: 4 }}>
                <Alert severity="error">{error || "Profile not found"}</Alert>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mt: 2 }}>
                    Go Back
                </Button>
            </Container>
        );
    }

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            {/* Optional: Back Button */}
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>
                Back
            </Button>

            <Paper elevation={3} sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                <UserAvatar
                    displayName={profile.displayName}
                    profilePictureUrl={profile.profilePictureUrl}
                    size={140}
                    sx={{mx: 'auto'}}
                />

                <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {profile.displayName}
                </Typography>

                {profile.archetype && (
                    <Typography variant="subtitle1" color="primary" sx={{ mb: 1, fontWeight: '500' }}>
                        Archetype: {profile.archetype}
                    </Typography>
                )}

                {(profile.city || profile.birthDate) && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        {[profile.city, profile.birthDate].filter(Boolean).join(" • ")}
                    </Typography>
                )}

                <Divider sx={{ my: 3 }} />

                <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                        About Me
                    </Typography>
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                        {profile.aboutMe || ""}
                    </Typography>
                </Box>

                <Box sx={{ mt: 4 }}>
                    <Divider sx={{ mb: 2 }} />
                    {userSummary?.id === profile.id ? (
                        <Button variant="outlined" fullWidth onClick={() => navigate("/profile")}>
                            Edit My Profile
                        </Button>
                    ) : (
                        <Button variant="contained" color="primary" fullWidth onClick={handleMessageClick}>
                            Message
                        </Button>
                    )}
                </Box>
            </Paper>
        </Container>
    );
}

export default PublicProfilePage;

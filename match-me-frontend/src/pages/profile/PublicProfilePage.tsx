import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/UseAuth";
import { getPublicProfile, type UserProfileType } from "../../api/profile";
import useProtectedImage from "../../hooks/useProtectedImage";

import {
    Container, Typography, Alert, Box, Paper, Avatar, Divider, Button, Skeleton
} from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

function PublicProfilePage() {
    const { id } = useParams<{ id: string }>(); // Grabs the ID from the URL
    const { token, userSummary } = useAuth();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [profile, setProfile] = useState<UserProfileType | null>(null);

    const profileImageUrl = useProtectedImage(profile?.profilePictureUrl);

    useEffect(() => {
        async function fetchProfile() {
            if (!token || !id) return;

            try {
                const data = await getPublicProfile(token, id);
                setProfile(data);
            } catch (err) {
                setError("Could not load this profile. " + (err as Error).message);
            } finally {
                setIsLoading(false);
            }
        }
        void fetchProfile();
    }, [token, id]);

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

    const initials = profile.displayName.trim().includes(" ")
        ? (profile.displayName.trim()[0] + profile.displayName.trim()[profile.displayName.trim().lastIndexOf(" ") + 1]).toUpperCase()
        : profile.displayName.trim().slice(0, 2).toUpperCase();

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            {/* Optional: Back Button */}
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>
                Back
            </Button>

            <Paper elevation={3} sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                <Avatar
                    src={profileImageUrl}
                    alt={profile.displayName}
                    sx={{ width: 120, height: 120, mx: 'auto', mb: 2, border: 4, borderColor: "primary.main", fontSize: '2.5rem' }}
                >
                    {initials}
                </Avatar>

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

                {userSummary?.id === profile.id && (
                    <Box sx={{ mt: 4 }}>
                        <Divider sx={{ mb: 2 }} />
                        <Button variant="outlined" fullWidth onClick={() => navigate("/profile")}>
                            Edit My Profile
                        </Button>
                    </Box>
                )}
            </Paper>
        </Container>
    );
}

export default PublicProfilePage;
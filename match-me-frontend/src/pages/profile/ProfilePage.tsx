import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { getToken } from "../../features/auth/authStorage";

import { getProfile, updateProfile } from "../../api/profile.ts";
import type { UpdateProfileRequestType, UserProfileType } from "../../api/profile.ts";
import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import { Input } from "../../components/ui/Input";
import { Button, Container, Typography, Alert, Stack, Divider, Box } from "@mui/material";

import { Avatar } from '@mui/material';
import useProtectedImage from "../../hooks/useProtectedImage.ts"; // Fixed path
import { getArchetypeImageUrl, getInitials } from "../../utils/profileHelpers"; // Fixed path

function ProfilePage() {
    const navigate = useNavigate();
    const token = getToken();

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [fullProfile, setFullProfile] = useState<UserProfileType | null>(null);
    const [isDateFocused, setIsDateFocused] = useState(false);

    const [formData, setFormData] = useState<UpdateProfileRequestType>({
        displayName: "",
        firstName: "",
        lastName: "",
        city: "",
        birthDate: "",
        aboutMe: ""
    });

    useEffect(() => {
        async function fetchProfile() {
            if (!token) return;
            try {
                const data = await getProfile(token);
                setFullProfile(data);
                setFormData({
                    displayName: data.displayName || "",
                    firstName: data.firstName || "",
                    lastName: data.lastName || "",
                    city: data.city || "",
                    birthDate: data.birthDate || "",
                    aboutMe: data.aboutMe || ""
                });
            } catch (err) {
                setError("Could not load profile. " + (err as Error).message);
            } finally {
                setIsLoading(false);
            }
        }
        void fetchProfile();
    }, [token]);

    const safeImageUrl = useProtectedImage(fullProfile?.profilePictureUrl);
    const archetypeFallback = getArchetypeImageUrl(fullProfile?.archetype || null);
    const initials = getInitials(fullProfile?.displayName);

    function handleChange(e: any) {
        const { name, value } = e.target;
        setFormData((prev: UpdateProfileRequestType) => ({ ...prev, [name]: value }));
    }

    async function handleSave() {
        if (!token) return;
        setIsSaving(true);
        setError("");
        setSuccessMessage("");

        try {
            const updatedProfile = await updateProfile(token, formData);
            setFullProfile(updatedProfile);
            setSuccessMessage("Profile updated successfully!");
        } catch (err) {
            setError("Failed to save profile. " + (err as Error).message);
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoading) return <Typography sx={{ mt: 4, textAlign: 'center' }}>Loading profile...</Typography>;

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
                <Avatar
                    src={safeImageUrl || archetypeFallback}
                    sx={{ width: 120, height: 120, border: 4, borderColor: "primary.main", mb: 2 }}
                >
                    {initials}
                </Avatar>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                    My Profile
                </Typography>
            </Box>

            {fullProfile?.archetype ? (
                <Alert severity="info" sx={{ mb: 3 }}>
                    <strong>Your Archetype: </strong> {fullProfile.archetype}
                </Alert>
            ) : (
                <Alert
                    severity="warning"
                    sx={{ mb: 3, alignItems: 'center', py: 1 }}
                    action={
                        <Button
                            variant="contained"
                            size="medium"
                            onClick={() => navigate('/bio')}
                            sx={{
                                bgcolor: 'primary.main',
                                color: 'white',
                                fontWeight: 'bold',
                                boxShadow: 2,
                                '&:hover': { bgcolor: 'primary.dark' }
                            }}
                        >
                            TAKE QUIZ
                        </Button>
                    }
                >
                    <strong>Your Archetype: </strong> Not discovered yet!
                </Alert>
            )}

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
            {successMessage && <Alert severity="success" sx={{ mb: 3 }}>{successMessage}</Alert>}

            <form onSubmit={(e: SyntheticEvent) => {
                e.preventDefault();
                void handleSave();
            }}>
                <Stack spacing={2}>
                    <Input
                        label="Display Name"
                        name="displayName"
                        value={formData.displayName}
                        onChange={handleChange}
                        required
                    />

                    <Stack direction="row" spacing={2}>
                        <Input
                            label="First Name"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                        />
                        <Input
                            label="Last Name"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                        />
                    </Stack>

                    <Stack direction="row" spacing={2}>
                        <Input
                            label="City"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                        />
                        <Input
                            label="Birth Date"
                            name="birthDate"
                            type={(formData.birthDate || isDateFocused) ? "date" : "text"}
                            onFocus={() => setIsDateFocused(true)}
                            onBlur={() => setIsDateFocused(false)}
                            value={formData.birthDate}
                            onChange={handleChange}
                        />
                    </Stack>

                    <Box>
                        <Input
                            label="About Me"
                            name="aboutMe"
                            value={formData.aboutMe}
                            onChange={handleChange}
                            multiline
                            rows={4}
                            inputProps={{ maxLength: 500 }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'right', mt: 0.5 }}>
                            {formData.aboutMe?.length || 0} / 500
                        </Typography>
                    </Box>

                    <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={isSaving}
                        sx={{ mt: 2 }}
                    >
                        {isSaving ? "Saving..." : "Save Profile"}
                    </Button>
                </Stack>
            </form>

            <Divider sx={{ my: 2 }} />

            <Button
                component={NavLink}
                to={`/profile/${fullProfile?.id || fullProfile?.id}`}
                variant="contained"
                fullWidth
                disabled={!fullProfile}
                sx={{
                    bgcolor: "darkcyan",
                    color: "white",
                    "&:hover": { bgcolor: "teal" }
                }}
            >
                View Public Profile
            </Button>
        </Container>
    );
}

export default ProfilePage;
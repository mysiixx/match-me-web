import { type ChangeEvent, useEffect, useState, type SyntheticEvent } from "react";
import { getAccessToken } from "../../features/auth/authStorage";
import { CONNECTION_TYPE_OPTIONS, deleteProfilePicture, getProfile, updateProfile, updateProfilePicture } from "../../api/profile.ts";
import type { UpdateProfileRequestType, UserProfileType } from "../../api/profile.ts";
import { getMyLocation, updateMyLocation } from "../../api/location.ts";
import { NavLink, useNavigate } from "react-router-dom";

import { Input } from "../../components/ui/Input";
import {
    Alert,
    Box,
    Button,
    Container,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Typography
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material/Select";
import { SubmitButton } from "../../components/ui/SubmitButton";
import { useOnboarding } from "../../features/onboarding/useOnboarding.ts";
import { useAuth } from "../../features/auth/UseAuth.tsx";
import UserAvatar from "../../components/user/UserAvatar.tsx";

import LocationSection, { type LocationFormState } from './LocationSection';
import { ESTONIAN_CITIES } from "../../data/cities.ts";

function ProfilePage() {
    const navigate = useNavigate();
    const accessToken = getAccessToken();
    const { updateUserSummary } = useAuth();
    const refreshOnboardingStatus = useOnboarding().refreshOnboardingStatus;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [cityError, setCityError] = useState(false); // NEW: Track if city is missing
    const [fullProfile, setFullProfile] = useState<UserProfileType | null>(null);
    const [isDateFocused, setIsDateFocused] = useState(false);
    const [isPictureSaving, setIsPictureSaving] = useState(false);
    const [avatarRefreshKey, setAvatarRefreshKey] = useState(0);

    const [formData, setFormData] = useState<UpdateProfileRequestType>({
        displayName: "",
        firstName: "",
        lastName: "",
        city: "",
        birthDate: "",
        aboutMe: "",
        connectionType: ""
    });

    const [locationData, setLocationData] = useState<LocationFormState>({
        selectedCity: null,
        gpsEnabled: false,
        gpsLatitude: null,
        gpsLongitude: null,
        preferredRadiusMeters: 50000
    });

    useEffect(() => {
        async function fetchData() {
            if (!accessToken) return;
            try {
                const [profileRes, locationRes] = await Promise.allSettled([
                    getProfile(accessToken),
                    getMyLocation(accessToken)
                ]);

                let savedCityName = "";
                let matchedCity = null;

                if (profileRes.status === "fulfilled") {
                    const data = profileRes.value;
                    savedCityName = data.city || "";
                    setFullProfile(data);
                    setFormData({
                        displayName: data.displayName || "",
                        firstName: data.firstName || "",
                        lastName: data.lastName || "",
                        city: savedCityName,
                        birthDate: data.birthDate || "",
                        aboutMe: data.aboutMe || "",
                        connectionType: data.connectionType || ""
                    });

                    // Match their saved string back to the city dropdown object
                    if (savedCityName) {
                        matchedCity = ESTONIAN_CITIES.find(c => c.displayName === savedCityName) || null;
                    }
                }

                if (locationRes.status === "fulfilled") {
                    const data = locationRes.value;
                    const isBrowser = data.source === "BROWSER";

                    setLocationData({
                        selectedCity: matchedCity,
                        gpsEnabled: isBrowser,
                        gpsLatitude: isBrowser ? data.latitude : null,
                        gpsLongitude: isBrowser ? data.longitude : null,
                        preferredRadiusMeters: data.preferredRadiusMeters,
                    });
                } else if (matchedCity) {
                    // Fallback: If they have a profile city but no location set yet
                    setLocationData(prev => ({ ...prev, selectedCity: matchedCity }));
                }
            } catch {
                setError("Could not load profile data.");
            } finally {
                setIsLoading(false);
            }
        }
        void fetchData();
    }, [accessToken]);

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    function handleConnectionTypeChange(e: SelectChangeEvent) {
        setFormData((prev) => ({ ...prev, connectionType: e.target.value as UpdateProfileRequestType["connectionType"] }));
    }

    async function handlePictureChange(e: ChangeEvent<HTMLInputElement>) {
        if (!accessToken) return;

        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        setIsPictureSaving(true);
        setError("");
        setSuccessMessage("");

        try {
            const updatedProfile = await updateProfilePicture(accessToken, file);
            setFullProfile(updatedProfile);
            updateUserSummary({
                displayName: updatedProfile.displayName,
                profilePictureUrl: addAvatarCacheKey(updatedProfile.profilePictureUrl),
            });
            setAvatarRefreshKey(prev => prev + 1);
            setSuccessMessage("Profile picture updated successfully!");
        } catch (err) {
            setError("Failed to update profile picture. " + (err as Error).message);
        } finally {
            setIsPictureSaving(false);
        }
    }

    async function handleRemovePicture() {
        if (!accessToken) return;

        setIsPictureSaving(true);
        setError("");
        setSuccessMessage("");

        try {
            const updatedProfile = await deleteProfilePicture(accessToken);
            setFullProfile(updatedProfile);
            updateUserSummary({
                displayName: updatedProfile.displayName,
                profilePictureUrl: updatedProfile.profilePictureUrl,
            });
            setAvatarRefreshKey(prev => prev + 1);
            setSuccessMessage("Profile picture removed successfully!");
        } catch (err) {
            setError("Failed to remove profile picture. " + (err as Error).message);
        } finally {
            setIsPictureSaving(false);
        }
    }

    async function handleSave() {
        if (!accessToken) return;

        // VALIDATION: Block save if no city is selected
        if (!locationData.selectedCity) {
            setCityError(true);
            setError("You must select a city before saving.");
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        setCityError(false);
        // -----------------------------------------------------

        setIsSaving(true);
        setError("");
        setSuccessMessage("");

        try {
            // 1. Sync the selected city into the profile payload
            const profilePayload = { ...formData };
            profilePayload.city = locationData.selectedCity.displayName;

            if (!profilePayload.birthDate) {
                delete profilePayload.birthDate;
            }

            if (!profilePayload.connectionType) {
                delete profilePayload.connectionType;
            }

            // 2. Save Profile
            const updatedProfile = await updateProfile(accessToken, profilePayload);
            setFullProfile(updatedProfile);
            updateUserSummary({
                displayName: updatedProfile.displayName,
                profilePictureUrl: updatedProfile.profilePictureUrl,
            });

            // 3. Save Location logic based on the toggle
            const isUsingGps = locationData.gpsEnabled && locationData.gpsLatitude !== null && locationData.gpsLongitude !== null;

            await updateMyLocation(accessToken, {
                latitude: isUsingGps ? locationData.gpsLatitude! : locationData.selectedCity.latitude,
                longitude: isUsingGps ? locationData.gpsLongitude! : locationData.selectedCity.longitude,
                preferredRadiusMeters: locationData.preferredRadiusMeters,
                source: isUsingGps ? "BROWSER" : "MANUAL"
            });

            await refreshOnboardingStatus();
            setSuccessMessage("Profile and preferences updated successfully!");
        } catch (err) {
            setError("Failed to save changes. " + (err as Error).message);
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoading) return <Typography sx={{ mt: 4, textAlign: 'center' }}>Loading profile...</Typography>;

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
                <UserAvatar
                    key={avatarRefreshKey}
                    displayName={fullProfile?.displayName}
                    profilePictureUrl={fullProfile?.profilePictureUrl}
                    size={140}
                />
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
                        <SubmitButton text="TAKE QUIZ" isLoading={false} onClick={() => navigate('/bio')} size="medium" sx={{ fontWeight: 'bold', boxShadow: 2 }} />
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
                    <Input label="Display Name" name="displayName" value={formData.displayName} onChange={handleChange} required />

                    <Box>
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                            Profile Picture
                        </Typography>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                            <Button
                                component="label"
                                variant="outlined"
                                disabled={isSaving || isPictureSaving}
                            >
                                {isPictureSaving ? "Uploading..." : "Upload or Change Picture"}
                                <input
                                    hidden
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    onChange={handlePictureChange}
                                />
                            </Button>
                            <Button
                                type="button"
                                variant="text"
                                color="error"
                                disabled={isSaving || isPictureSaving}
                                onClick={() => void handleRemovePicture()}
                            >
                                Remove Custom Picture
                            </Button>
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            JPG or PNG, up to 2 MB.
                        </Typography>
                    </Box>

                    <Stack direction="row" spacing={2}>
                        <Input label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} />
                        <Input label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} />
                    </Stack>

                    <Input
                        label="Birth Date"
                        name="birthDate"
                        type={(formData.birthDate || isDateFocused) ? "date" : "text"}
                        onFocus={() => setIsDateFocused(true)}
                        onBlur={() => setIsDateFocused(false)}
                        value={formData.birthDate}
                        onChange={handleChange}
                    />

                    <Box>
                        <Input
                            label="About Me"
                            name="aboutMe"
                            value={formData.aboutMe}
                            onChange={handleChange}
                            multiline
                            rows={4}
                            slotProps={{ htmlInput: { maxLength: 500 } }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'right', mt: 0.5 }}>
                            {formData.aboutMe?.length || 0} / 500
                        </Typography>
                    </Box>

                    <FormControl fullWidth required>
                        <InputLabel id="connection-type-label">Looking for</InputLabel>
                        <Select
                            labelId="connection-type-label"
                            name="connectionType"
                            value={formData.connectionType || ""}
                            label="Looking for"
                            onChange={handleConnectionTypeChange}
                            disabled={isSaving}
                        >
                            {CONNECTION_TYPE_OPTIONS.map(option => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {/* Passing down the cityError to highlight the dropdown if missed */}
                    <LocationSection
                        locationData={locationData}
                        setLocationData={setLocationData}
                        disabled={isSaving}
                        cityError={cityError}
                    />

                    <SubmitButton
                        isLoading={isSaving}
                        text="Save Profile"
                        size="large"
                        sx={{ mt: 2, mb: 4 }}
                    />
                </Stack>
            </form>

            <Divider sx={{ my: 2 }} />

            <Button
                component={NavLink}
                to={`/profile/${fullProfile?.id}`}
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

function addAvatarCacheKey(profilePictureUrl: string | undefined): string | undefined {
    if (!profilePictureUrl) return profilePictureUrl;

    const separator = profilePictureUrl.includes("?") ? "&" : "?";
    return `${profilePictureUrl}${separator}v=${Date.now()}`;
}

import { useState } from 'react';
import { Box, Button, Typography, Autocomplete, TextField, Slider, Alert, CircularProgress, Switch, FormControlLabel, Divider } from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { ESTONIAN_CITIES, type CityCoordinate } from '../../data/cities';

export interface LocationFormState {
    selectedCity: CityCoordinate | null;
    gpsEnabled: boolean;
    gpsLatitude: number | null;
    gpsLongitude: number | null;
    preferredRadiusMeters: number;
}

interface LocationSectionProps {
    locationData: LocationFormState;
    setLocationData: (data: LocationFormState) => void;
    disabled?: boolean;
    cityError?: boolean;
}

export default function LocationSection({ locationData, setLocationData, disabled, cityError }: LocationSectionProps) {
    const [isAcquiring, setIsAcquiring] = useState(false);
    const [geoError, setGeoError] = useState("");

    const acquireBrowserLocation = () => {
        setIsAcquiring(true);
        setGeoError("");

        if (!navigator.geolocation) {
            setGeoError("Geolocation is not supported by your browser.");
            setIsAcquiring(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocationData({
                    ...locationData,
                    gpsEnabled: true, // Ensure it stays on
                    gpsLatitude: position.coords.latitude,
                    gpsLongitude: position.coords.longitude,
                });
                setIsAcquiring(false);
            },
            (error) => {
                setGeoError(error.message || "Failed to get precise location.");
                setLocationData({ ...locationData, gpsEnabled: false }); // Turn switch back off if it failed
                setIsAcquiring(false);
            }
        );
    };

    const handleToggleGps = (event: React.ChangeEvent<HTMLInputElement>) => {
        const isTurnedOn = event.target.checked;

        if (isTurnedOn) {
            // Immediately ask for location the first time they switch it on
            setLocationData({ ...locationData, gpsEnabled: true });
            acquireBrowserLocation();
        } else {
            // Turn off and wipe the GPS data, reverting to city
            setLocationData({
                ...locationData,
                gpsEnabled: false,
                gpsLatitude: null,
                gpsLongitude: null
            });
            setGeoError("");
        }
    };

    return (
        <Box sx={{ p: 3, border: '1px solid lightgray', borderRadius: 2, mt: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Location Preferences</Typography>

            <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Public Display City*
                </Typography>
                <Autocomplete
                    options={ESTONIAN_CITIES}
                    getOptionLabel={(option) => option.displayName}
                    value={locationData.selectedCity ?? undefined}
                    onChange={(_e, newValue) => setLocationData({ ...locationData, selectedCity: newValue })}
                    disableClearable
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Select your city"
                            error={cityError}
                            helperText={cityError ? "You must select a city." : ""}
                        />
                    )}
                    disabled={disabled}
                />
            </Box>

            <Typography gutterBottom>Match Radius: {locationData.preferredRadiusMeters / 1000} km</Typography>
            <Slider
                value={locationData.preferredRadiusMeters / 1000}
                onChange={(_e, newValue) => setLocationData({ ...locationData, preferredRadiusMeters: (newValue as number) * 1000 })}
                min={10}
                max={200}
                step={10}
                valueLabelDisplay="auto"
                disabled={disabled}
                sx={{ mb: 3 }}
            />

            <Divider sx={{ mb: 3 }} />

            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Precise Discovery
            </Typography>

            <FormControlLabel
                control={
                    <Switch
                        checked={locationData.gpsEnabled}
                        onChange={handleToggleGps}
                        disabled={disabled || isAcquiring}
                        color="primary"
                    />
                }
                label="Enable GPS Tracking for Matches"
                sx={{ mb: 2, display: 'block' }}
            />

            {geoError && <Alert severity="error" sx={{ mb: 2 }}>{geoError}</Alert>}
            {locationData.gpsEnabled && locationData.gpsLatitude && (
                <Alert severity="success" sx={{ mb: 2 }}>GPS Active! Don't forget to save your profile.</Alert>
            )}

            {locationData.gpsEnabled && (
                <Button
                    variant="outlined"
                    startIcon={isAcquiring ? <CircularProgress size={20} color="inherit" /> : <MyLocationIcon />}
                    onClick={acquireBrowserLocation}
                    disabled={disabled || isAcquiring}
                    fullWidth
                >
                    Update Current GPS Coordinates
                </Button>
            )}
        </Box>
    );
}
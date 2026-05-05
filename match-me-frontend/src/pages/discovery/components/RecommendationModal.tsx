import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import PersonAddIcon from '@mui/icons-material/PersonAdd';
import NotInterestedIcon from '@mui/icons-material/NotInterested';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CloseIcon from '@mui/icons-material/Close';

import { useGetPublicProfile } from "../../../features/recommendations/useProfile";
import useProtectedImage from '../../../hooks/useProtectedImage';


type RecommendationModalProps = {
    userId: number;
    open: boolean;
    onClose: () => void;
    onRequest: (e: React.MouseEvent) => void;
    onDismiss: (e: React.MouseEvent) => void;
}

/**
 * ---- TODO ----
 * - ADD RADAR CHART
 * - ADD MATCH PERCENTAGE
 */

export default function RecommendationModal({ userId, open, onClose, onRequest, onDismiss }: RecommendationModalProps) {
    const profile = useGetPublicProfile(userId);
    const img = useProtectedImage(profile?.profilePictureUrl);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth={!!profile}>
            {!profile ? (
                <DialogContent sx={{ display: "flex", justifyContent: "center", alignItems: "center", p: 5 }}>
                    <CircularProgress /> 
                </DialogContent>
            ) : (
                <Box>
                    <Box sx={{ height: 90, bgcolor: "primary.light", position: "relative" }}>
                        <IconButton
                            onClick={onClose}
                            sx={{ top: 5, right: 5, position: "absolute", color: "white" }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <Avatar src={img} sx={{ position: "absolute", width: 80, height: 80, bottom: -32, left: 24, border: "1px solid black" }} />
                    </Box>

                    <DialogContent sx={{ pt: 5 }}>
                        <Typography variant="h5">
                            {profile.displayName}
                        </Typography>
                        <Stack direction={"row"} spacing={1} sx={{ mb: 1 }}>
                            {(profile.city && 
                                <Chip label={profile.city} icon={<LocationOnIcon />} size="small" variant="outlined" />
                            )}
                            {(profile.archetype && 
                                <Chip label={profile.archetype} size="small" color="primary" />
                            )}
                        </Stack>
                        <Typography variant="body1">
                            {profile.aboutMe}
                        </Typography>
                    </DialogContent>

                    <DialogActions sx={{ pt: 0 }}>
                        <Button startIcon={<NotInterestedIcon />} onClick={onDismiss} color="inherit">
                            Not Interested
                        </Button>
                        <Button startIcon={<PersonAddIcon />} onClick={onRequest} variant="contained">
                            Connect
                        </Button>
                    </DialogActions>
                </Box>
            )}

        </Dialog>
    );
}
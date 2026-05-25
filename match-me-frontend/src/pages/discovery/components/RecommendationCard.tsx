import {useState, type MouseEvent} from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

import IconButton from '@mui/material/IconButton';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import NotInterestedIcon from '@mui/icons-material/NotInterested';
import LocationOnIcon from '@mui/icons-material/LocationOn';

import RecommendationModal from './RecommendationModal';
import {useGetPublicProfile} from '../../../features/recommendations/useProfile';
import {useDismissRecommendation} from '../../../features/recommendations/useRecommendations';
import {useRequestConnection} from '../../../features/connections/useConnections';
import UserAvatar from "../../../components/user/UserAvatar.tsx";

type RecommendationCardProps = {
    rec: { id: number, score: number };
    onActioned: (id: number) => void;
}

export default function RecommendationCard({rec, onActioned}: RecommendationCardProps) {
    const [profileOpen, setProfileOpen] = useState(false);
    const id = rec.id;
    const score = rec.score;

    // Hooks before early returns
    const profile = useGetPublicProfile(id);
    const request = useRequestConnection();
    const dismiss = useDismissRecommendation();

    if (!profile) return null;
    const {displayName, aboutMe, city, archetype, profilePictureUrl} = profile;

    const handleRequest = async (e: MouseEvent) => {
        e.stopPropagation();
        await request(id);
        onActioned(id);
    };

    const handleDismiss = async (e: MouseEvent) => {
        e.stopPropagation();
        await dismiss(id);
        onActioned(id);
    };


    return (
        <Box sx={{ height: "100%" }}>
            <Card
                onClick={() => setProfileOpen(true)}
                sx={{
                    cursor: "pointer",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    border: "1px solid lightgray",
                    transition: "box-shadow 0.2s, transform 0.2s",
                    "&:hover": {
                        boxShadow: 6,
                        transform: "translateY(-2px)"
                    }
                }}
            >
                <CardHeader
                    sx={{pb: 0}}
                    avatar={<UserAvatar
                        displayName={displayName}
                        profilePictureUrl={profilePictureUrl}
                        size={64}
                    />}
                    title={<Typography variant="h6" sx={{mb: 0}}>{displayName}</Typography>}
                    subheader={
                        <Stack direction="row" spacing={1}>
                            {city && (
                                <Chip icon={<LocationOnIcon/>} label={city} size="small"></Chip>
                            )}
                            {archetype && (
                                <Chip label={archetype} size="small" variant='outlined' color='primary'></Chip>
                            )}
                        </Stack>
                    }
                />

                <CardContent sx={{pb: 0}}>
                    <Typography variant="body2">
                        {aboutMe}
                    </Typography>
                </CardContent>

                <CardActions sx={{justifyContent: "flex-end", pt: 0}}>
                    <Tooltip title="Connect">
                        <IconButton onClick={handleRequest}>
                            <PersonAddIcon color="primary"/>
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Dismiss">
                        <IconButton onClick={handleDismiss}>
                            <NotInterestedIcon fontSize="small"/>
                        </IconButton>
                    </Tooltip>
                </CardActions>
            </Card>

            <RecommendationModal
                userId={id}
                score={score}
                open={profileOpen}
                onClose={() => setProfileOpen(false)}
                onRequest={handleRequest}
                onDismiss={handleDismiss}
            />
        </Box>
    );
}
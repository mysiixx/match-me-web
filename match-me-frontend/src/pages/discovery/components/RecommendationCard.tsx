import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import NotInterestedIcon from '@mui/icons-material/NotInterested';
import AddIcon from '@mui/icons-material/Add';

import useProtectedImage from '../../../hooks/useProtectedImage';
import { useGetPublicProfile } from '../../../features/recommendations/useProfile';
import { useDismissRecommendation } from '../../../features/recommendations/useRecommendations';
import { useRequestConnection } from '../../../features/connections/useConnections';

type RecommendationCardProps = {
    id: number;
    onActioned: (id: number) => void;
}

export default function RecommendationCard(recommendation: RecommendationCardProps) {
    const id = recommendation.id;
    
    // Hooks before early returns
    const profile = useGetPublicProfile(id);
    const img = useProtectedImage(profile?.profilePictureUrl);
    const request = useRequestConnection();
    const dismiss = useDismissRecommendation();

    if(!profile) return "Loading...";

    const displayName: string = profile.displayName;
    const aboutMe: string | undefined = profile.aboutMe;
    const city: string | undefined = profile.city;
    const archetype: string | undefined = profile.archetype;
    
    return (
        <Card sx={{ maxWidth: 350 }}>
            <CardHeader
                sx={{ pb: 0 }}
                avatar={<Avatar src={img} />}
                title={displayName}
                subheader={
                    // TODO: Remove ID
                    <Stack>
                        <span>{city}</span>
                        <span>{archetype}</span>
                        <span>ID: {id}</span>
                    </Stack>
                }
                action={
                    <Stack direction={"row"}>
                        <IconButton 
                            aria-label='add'
                            onClick={() => {
                                request(id);
                            }}
                        >
                            <AddIcon />
                        </IconButton>
                        <IconButton 
                            aria-label='dismiss'
                            onClick={() => {
                                dismiss(id);
                            }}
                        >
                            <NotInterestedIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                }
            />
            <CardContent>
                <Typography variant="body2">
                    {aboutMe}
                </Typography>
            </CardContent>
        </Card>
    );
}
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import RecommendationCard from './components/RecommendationCard';
import { useGetRecommendations } from '../../features/recommendations/useRecommendations.ts';


function DiscoveryPage() {
    const { recommendations, removeRecommendation, fetchRecommendations, isLoading } = useGetRecommendations();
    const handleActioned = async (id: number) => {
        removeRecommendation(id);
        await fetchRecommendations();
    };
    
    if(isLoading) {
        return (
            <Box sx={{
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)"
            }}>
                <CircularProgress />
            </Box>
        );
    }

    // Displays recommendations or loading spinner if none are found
    if (!recommendations.length) {
    return (
        <Box sx={{
            textAlign: "center",
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)"
        }}>
            <Typography variant="h6" gutterBottom>No recommendations yet</Typography>
            <Typography variant="body2" color="text.secondary">
                Check back later or update your profile to improve your matches.
            </Typography>
        </Box>
    );
}

    return (
        <Box sx={{ width: "100%", mt: 2, p: 3 }}>
            <Grid container spacing={2} sx={{ justifyContent: "center" }}>
                {recommendations.map(r => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
                        <RecommendationCard rec={r} onActioned={handleActioned} />
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}

export default DiscoveryPage;
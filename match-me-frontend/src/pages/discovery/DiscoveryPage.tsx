import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';

import RecommendationCard from './components/RecommendationCard';
import { useGetRecommendations } from '../../features/recommendations/useRecommendations.ts';


function DiscoveryPage() {
    const { recommendations, removeRecommendation, fetchRecommendations } = useGetRecommendations();
    const handleActioned = async (id: number) => {
        if(recommendations.length < 10) {
            await fetchRecommendations();
        }
        removeRecommendation(id);
    };
    
    // Displays recommendations or loading spinner if none are found
    // 55px height comes from topNav bar
    if(!recommendations.length) {
        return (
            <Box sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "calc(100vh - 55px)",
                "@supports (height: 100dvh)": {
                    height: "calc(100dvh - 55px)"
                },
                paddingBottom: "55px"
            }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ mt: 2, p: 3 }}>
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
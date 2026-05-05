import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';

import RecommendationCard from './components/RecommendationCard';
import { useGetRecommendations } from '../../features/recommendations/useRecommendations.ts';


function DiscoveryPage() {
    const { recommendations, removeRecommendation, fetchRecommendations } = useGetRecommendations();
    const handleActioned = async (id: number) => {
        removeRecommendation(id);
        await fetchRecommendations();
    };
    
    // Displays recommendations or Loading... if none are found
    if(!recommendations.length) return <p>Loading...</p>;    

    return (
        <Box sx={{ mt: 2, p: 3 }}>
            <Grid container spacing={2} sx={{ justifyContent: "center" }}>
                {recommendations.map(r => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
                        <RecommendationCard id={r.id} onActioned={handleActioned} />
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}

export default DiscoveryPage;
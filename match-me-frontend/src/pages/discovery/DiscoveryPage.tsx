import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';

import RecommendationCard from './components/RecommendationCard';
import { useGetRecommendations } from '../../features/recommendations/useRecommendations.ts';


function DiscoveryPage() {
    const { recommendations, removeRecommendation, fetchRecommendations } = useGetRecommendations();
    
    // Displays recommendations or Loading... if none are found
    if(!recommendations.length) return <p>Loading...</p>;    

    return (
        <Box sx={{ p: 3 }}>
            <Grid container spacing={2} justify-content="center">
                {recommendations.map(r => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
                        <RecommendationCard id={r.id} onActioned={removeRecommendation} />
                    </Grid>
                ))}
            </Grid>
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                <Button variant="outlined" onClick={fetchRecommendations}>Load more...</Button>
            </Box>
        </Box>
    );
}

export default DiscoveryPage;
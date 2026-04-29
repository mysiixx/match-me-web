import RecommendationCard from './RecommendationCard';
import { useGetRecommendations } from '../../../features/recommendations/useRecommendations.ts';


export default function RecommendationsTab() {
    const recommendations = useGetRecommendations();
    
    // Displays recommendations or Loading... if none are found
    if(!recommendations.length) return <p>Loading...</p>;    

    return (
        recommendations.map(r => <RecommendationCard key={r.id} id={r.id} />)
    );
}
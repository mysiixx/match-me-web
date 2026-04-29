import { useState, useEffect } from 'react';
import { useAuth } from '../auth/UseAuth';
import { getRecommendations } from '../../api/recommendations';
import type { RecommendationsResponse } from './types/Recommendation';

// Gets recommendations and returns ids
export function useGetRecommendations() {
    const [recommendations, setRecommendations] = useState<RecommendationsResponse>([]);
    const token = useAuth().token;

    useEffect(() => {
        async function fetchData() {
            if(!token) return;
            const res = await getRecommendations(token);
            const ids = res.map((id: RecommendationsResponse) => id);
                
            setRecommendations(ids);
        }

        fetchData();
    }, [token]);

    return recommendations;
}
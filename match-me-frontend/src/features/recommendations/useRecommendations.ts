import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../auth/UseAuth';
import { getRecommendations, dismissRecommendation } from '../../api/recommendations';
import type { RecommendationsResponse } from './types/Recommendation';

// Gets recommendations and returns ids
export function useGetRecommendations() {
    const [recommendations, setRecommendations] = useState<RecommendationsResponse>([]);
    const token = useAuth().token;

    const fetchRecommendations = useCallback(async () => {
        if(!token) return;
        const res: RecommendationsResponse = await getRecommendations(token);
            
        // Merge old and new recommendations instead of always replacing
        setRecommendations(prev => {
            const existingIds = new Set(prev.map(r => r.id));
            const newItems = res.filter(r => !existingIds.has(r.id));
            return [...prev, ...newItems];
        });
    }, [token]);

    useEffect(() => {               // Disabled ESLint warning since it doesnt apply here with async context
        fetchRecommendations();     // eslint-disable-line react-hooks/set-state-in-effect
    }, [fetchRecommendations]);

    // Function for removing a recommendation when dismissed or added
    function removeRecommendation(id: number) {
        setRecommendations(prev => prev.filter(r => r.id !== id));
    }

    return { recommendations, removeRecommendation, fetchRecommendations };
}

// Dismisses a recommendation
export function useDismissRecommendation() {
    const token = useAuth().token;

    async function dismiss(id: number) {
        if(!token) return;
        await dismissRecommendation(token, id);
    }

    return dismiss;
}
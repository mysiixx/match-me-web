import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../auth/UseAuth';
import { getRecommendations, dismissRecommendation } from '../../api/recommendations';

import type { RecommendationsResponse } from '../../api/recommendations';

// Gets recommendations and returns ids
export function useGetRecommendations() {
    const [recommendations, setRecommendations] = useState<RecommendationsResponse>([]);
    const [isLoading, setIsLoading] = useState(true);
    const token = useAuth().token;

    // Function for getting new recommendations
    const fetchRecommendations = useCallback(async () => {
        if(!token) return;
        const res = await getRecommendations(token);
            
        setRecommendations(res);
    }, [token]);

    useEffect(() => {               // Disabled ESLint warning since it doesnt apply here with async context
        fetchRecommendations();     // eslint-disable-line react-hooks/set-state-in-effect
        setIsLoading(false);
    }, [fetchRecommendations]);

    // Function for removing a recommendation when dismissed or added
    function removeRecommendation(id: number) {
        setRecommendations(prev => prev.filter(r => r.id !== id));
    }

    return { recommendations, removeRecommendation, fetchRecommendations, isLoading };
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
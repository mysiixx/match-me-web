import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../auth/UseAuth';
import { getRecommendations, dismissRecommendation } from '../../api/recommendations';

import type { RecommendationsResponse } from '../../api/recommendations';

// Gets recommendations and returns ids
export function useGetRecommendations() {
    const [recommendations, setRecommendations] = useState<RecommendationsResponse>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const token = useAuth().token;

    // Function for getting new recommendations
    const fetchRecommendations = useCallback(async (): Promise<RecommendationsResponse | undefined> => {
        if(!token) return;
        const res = await getRecommendations(token);
        
        setRecommendations(res);
        return res;
    }, [token]);

    useEffect(() => {
        async function loadRecommendations() {
            try {
                await fetchRecommendations();
            } catch (err) {
                setError(err instanceof Error ? err.message : "Something went wrong");
            } finally {
                setIsLoading(false);
            }
        }

        void loadRecommendations();
    }, [fetchRecommendations]);

    // Function for removing a recommendation when dismissed or added
    function removeRecommendation(id: number) {
        setRecommendations(prev => prev.filter(r => r.id !== id));
        void fetchRecommendations();
    }

    return { recommendations, removeRecommendation, isLoading, error };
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

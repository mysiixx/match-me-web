import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../auth/UseAuth';
import { getRecommendations, getScore, dismissRecommendation } from '../../api/recommendations';

export type RecommendationsWithScore = {
    id: number;
    score: number;
};


// Gets recommendations and returns ids
export function useGetRecommendations() {
    const [recommendations, setRecommendations] = useState<RecommendationsWithScore[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const accessToken = useAuth().accessToken;

    // Function for getting new recommendations
    const fetchRecommendations = useCallback(async () => {
        if (!accessToken) return;
        const res = await getRecommendations(accessToken);

        const withScores = await Promise.all(
            res.map(async (r) => {
                const { score } = await getScore(accessToken, r.id);
                
                return { 
                    id: r.id,
                    score
                };
            })
        );

        setRecommendations(withScores);
        return withScores;
    }, [accessToken]);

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
    const accessToken = useAuth().accessToken;

    async function dismiss(id: number) {
        if (!accessToken) return;
        await dismissRecommendation(accessToken, id);
    }

    return dismiss;
}

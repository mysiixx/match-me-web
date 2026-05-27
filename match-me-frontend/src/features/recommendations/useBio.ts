import type { BioResponse } from './types/Bio';

import { useState, useEffect } from 'react';
import { useAuth } from '../auth/UseAuth';
import { getUserBio, getMyBio } from '../../api/bio';

// Gets and returns a specific users profile info
export function useGetUserBio(userId: number) {
    const [bio, setBio] = useState<BioResponse | null>(null);
    const accessToken = useAuth().accessToken;

    useEffect(() => {
        async function fetchData() {
            if(!accessToken || !userId) return;

            const res = await getUserBio(accessToken, userId);
            
            setBio(res);
        }
        fetchData();
    }, [accessToken, userId]);

    return bio;
}

export function useGetMyBio() {
    const [bio, setBio] = useState<BioResponse | null>(null);
    const accessToken = useAuth().accessToken;

    useEffect(() => {
        async function fetchData() {
            if(!accessToken) return;

            const res = await getMyBio(accessToken);
            
            setBio(res);
        }
        fetchData();
    }, [accessToken]);

    return bio;
}

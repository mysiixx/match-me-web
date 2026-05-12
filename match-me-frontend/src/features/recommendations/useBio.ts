import type { BioResponse } from './types/Bio';

import { useState, useEffect } from 'react';
import { useAuth } from '../auth/UseAuth';
import { getUserBio, getMyBio } from '../../api/bio';

// Gets and returns a specific users profile info
export function useGetUserBio(userId: number) {
    const [bio, setBio] = useState<BioResponse | null>(null);
    const token = useAuth().token;

    useEffect(() => {
        async function fetchData() {
            if(!token || !userId) return;

            const res = await getUserBio(token, userId);
            
            setBio(res);
        }
        fetchData();
    }, [token, userId]);

    return bio;
}

export function useGetMyBio() {
    const [bio, setBio] = useState<BioResponse | null>(null);
    const token = useAuth().token;

    useEffect(() => {
        async function fetchData() {
            if(!token) return;

            const res = await getMyBio(token);
            
            setBio(res);
        }
        fetchData();
    }, [token]);

    return bio;
}
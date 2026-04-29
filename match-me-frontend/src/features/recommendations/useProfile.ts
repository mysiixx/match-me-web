import { getProfile } from '../../api/profile';
import { useState, useEffect } from 'react';
import { useAuth } from '../auth/UseAuth';
import type { ProfileResponse } from '../../types/Profile';

// Gets and returns a specific users profile info
export function useGetProfile(id: number) {
    const [profile, setProfile] = useState<ProfileResponse | null>(null);
    const token = useAuth().token;

    useEffect(() => {
        async function fetchData() {
            if(!token) return;
            const res = await getProfile(token, id);
            
            setProfile(res);
        }
        fetchData();
    }, [token, id]);

    return profile;
}
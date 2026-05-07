import { type UserProfileType, getPublicProfile } from '../../api/profile';
import { useState, useEffect } from 'react';
import { useAuth } from '../auth/UseAuth';

// Gets and returns a specific users profile info
export function useGetPublicProfile(id: number) {
    const [profile, setProfile] = useState<UserProfileType | null>(null);
    const token = useAuth().token;

    useEffect(() => {
        async function fetchData() {
            if(!token || !id) return;
            const userId = id.toString();

            const res = await getPublicProfile(token, userId);
            
            setProfile(res);
        }
        fetchData();
    }, [token, id]);

    return profile;
}
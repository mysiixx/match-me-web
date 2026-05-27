import { type UserProfileType, getPublicProfile } from '../../api/profile';
import { useState, useEffect } from 'react';
import { useAuth } from '../auth/UseAuth';

// Gets and returns a specific users profile info
export function useGetPublicProfile(id: number) {
    const [profile, setProfile] = useState<UserProfileType | null>(null);
    const accessToken = useAuth().accessToken;

    useEffect(() => {
        async function fetchData() {
            if(!accessToken || !id) return;
            const userId = id.toString();

            const res = await getPublicProfile(accessToken, userId);
            
            setProfile(res);
        }
        fetchData();
    }, [accessToken, id]);

    return profile;
}

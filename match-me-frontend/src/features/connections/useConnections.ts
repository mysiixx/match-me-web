import { requestConnection } from '../../api/connections';
import { useAuth } from '../auth/UseAuth';

// Friend request to a user
export function useRequestConnection() {
    const token = useAuth().token;

    async function request(targetUserId: number) {
        if(!token) return;
        await requestConnection(token, targetUserId);
    }

    return request;
}
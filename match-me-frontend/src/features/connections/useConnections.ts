import { useCallback, useEffect, useState } from 'react';

import type { ConnectionResponse } from '../../api/connections';
import type { UserProfileType } from '../../api/profile';

import { useAuth } from '../auth/UseAuth';
import { getPublicProfile } from '../../api/profile';
import {
    getConnections,
    getIncomingRequests,
    getSentRequests,
    requestConnection,
    removeConnection,
    acceptRequest,
    declineRequest
} from '../../api/connections';

export type ConnectionWithUser = {
    id: number;
    user: UserProfileType;
};

// Friend request to a user
export function useRequestConnection() {
    const token = useAuth().token;

    async function request(targetUserId: number) {
        if (!token) return;
        await requestConnection(token, targetUserId);
    }

    return request;
}

// Get accepted connection, incoming and sent requests
export function useGetConnections() {
    const token = useAuth().token;

    const [connections, setConnections] = useState<ConnectionWithUser[]>([]);
    const [incomingRequests, setIncomingRequests] = useState<ConnectionWithUser[]>([]);
    const [sentRequests, setSentRequests] = useState<ConnectionWithUser[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNetworkData = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        setError(null);
        try {
            const [conns, incoming, sent] = await Promise.all([
                getConnections(token),
                getIncomingRequests(token),
                getSentRequests(token)
            ]);

            const [mappedConns, mappedIncoming, mappedSent] = await Promise.all([
                mapUsersToConnections(conns, token),
                mapUsersToConnections(incoming, token),
                mapUsersToConnections(sent, token)
            ]);

            setConnections(mappedConns);
            setIncomingRequests(mappedIncoming);
            setSentRequests(mappedSent);
        } catch (err) {
            setError("Failed to load network data. Please try again later.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchNetworkData();
    }, [fetchNetworkData]);


    const handleAccept = async (connectionId: number) => {
        if (!token) return;
        try {
            await acceptRequest(token, connectionId);
            await fetchNetworkData(); // Refresh lists to move user from Incoming to Connections
        } catch {
            setError("Failed to accept request.");
        }
    };

    const handleDecline = async (connectionId: number) => {
        if (!token) return;
        try {
            await declineRequest(token, connectionId);
            await fetchNetworkData();
        } catch {
            setError("Failed to decline request.");
        }
    };

    const handleCancel = async (connectionId: number) => {
        if (!token) return;
        try {
            await removeConnection(token, connectionId);
            await fetchNetworkData();
        } catch {
            setError("Failed to cancel request.");
        }
    };

    const handleRemoveFriend = async (connectionId: number) => {
        if (!token) return;
        if (!window.confirm("Are you sure you want to remove this connection?")) return;

        try {
            await removeConnection(token, connectionId);
            await fetchNetworkData();
        } catch {
            setError("Failed to remove connection.");
        }
    };

    return {
        connections,
        incomingRequests,
        sentRequests,
        isLoading,
        error,
        handleAccept,
        handleDecline,
        handleCancel,
        handleRemoveFriend,
    };
}

const mapUsersToConnections = async (conns: ConnectionResponse[], token: string): Promise<ConnectionWithUser[]> => {
    return Promise.all(
        conns.map(async (c) => {
            const userProfile = await getPublicProfile(token, c.id.toString());

            return {
                id: c.id,
                user: userProfile
            };
        })
    );
}

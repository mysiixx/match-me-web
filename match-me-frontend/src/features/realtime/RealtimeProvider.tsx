import {RealtimeContext} from "./RealtimeContext.tsx";
import {useCallback, useMemo, useState, type ReactNode, useRef, useEffect} from "react";
import type {
    RealtimeConnectionStatus,
    RealtimeContextType,
    RealtimeEvent, RealtimeEventListener,
    UserPresenceStatusType
} from "./realtimeTypes.ts";
import {createWsClient} from "./wsClient.ts";
import {useAuth} from "../auth/UseAuth.tsx";

export function RealtimeProvider({children}: { children: ReactNode }) {
    const [usersPresenceStatus, setUsersPresenceStatus] = useState<UserPresenceStatusType>({});
    const [socketConnectionStatus, setSocketConnectionStatus] = useState<RealtimeConnectionStatus>("disconnected");
    const {accessToken, userSummary} = useAuth();

    const realtimeClient = useRef<ReturnType<typeof createWsClient> | null>(null);
    const connectionStatus: RealtimeConnectionStatus = accessToken ? socketConnectionStatus : "disconnected";
    const eventListeners = useRef(new Set<RealtimeEventListener>());

    const isUserOnline = useCallback((userId: number): boolean => {
        return usersPresenceStatus[userId] ?? false;
    }, [usersPresenceStatus]);


    const setUserPresence = useCallback((userId: number, status: boolean) => {
        setUsersPresenceStatus((prev: UserPresenceStatusType): UserPresenceStatusType => {
            if (prev[userId] === status) {
                return prev;
            }
            return {
                ...prev,
                [userId]: status,
            };
        });
    }, []);


    const seedUsers = useCallback((userIds: number[]) => {
        setUsersPresenceStatus((prev: UserPresenceStatusType): UserPresenceStatusType => {
            let changed = false;
            const next = {...prev};

            for (const userId of userIds) {
                if (!(userId in next)) {
                    next[userId] = false;
                    changed = true;
                }
            }
            return changed ? next : prev;
        });
    }, []);

    const subscribeToChat = useCallback((chatId: number) => {
        realtimeClient.current?.subscribeToChat(chatId);
    }, []);

    const handleRealtimeEvent = useCallback((event: RealtimeEvent) => {
        if (event.type === "user.online") {
            setUserPresence(event.payload.userId, true);
            return;
        }

        if (event.type === "user.offline") {
            setUserPresence(event.payload.userId, false);
        }

        for (const listener of eventListeners.current) {
            listener(event);
        }
    }, [setUserPresence]);

    const addEventListener = useCallback((listener: RealtimeEventListener) => {
        eventListeners.current.add(listener);

        return () => {
            eventListeners.current.delete(listener);
        };
    }, []);

    useEffect(() => {
        if (!accessToken || !userSummary) {
            void realtimeClient.current?.disconnect();
            realtimeClient.current = null;
            return;
        }

        const client = createWsClient(accessToken, userSummary.id, handleRealtimeEvent, setSocketConnectionStatus);
        realtimeClient.current = client;
        client.connect();

        return () => {
            void client.disconnect();
            if (realtimeClient.current === client) {
                realtimeClient.current = null;
            }
        };
    }, [accessToken, userSummary, handleRealtimeEvent]);

    const typingStarted = useCallback((chatId: number) => {
        realtimeClient.current?.typingStarted(chatId);
    }, []);

    const typingStopped = useCallback((chatId: number) => {
        realtimeClient.current?.typingStopped(chatId);
    }, []);

    const realtimeValue: RealtimeContextType = useMemo(() => ({
        seedUsers,
        isUserOnline,
        setUserPresence,
        connectionStatus,
        subscribeToChat,
        addEventListener,
        typingStarted,
        typingStopped
    }), [
        seedUsers,
        isUserOnline,
        setUserPresence,
        connectionStatus,
        subscribeToChat,
        addEventListener,
        typingStarted,
        typingStopped
    ]);


    return (
        <RealtimeContext value={realtimeValue}>
            {children}
        </RealtimeContext>
    )
}

import { RealtimeContext } from "./RealtimeContext.tsx";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { UserPresenceStatusType } from "./realtimeTypes.ts";

export function RealtimeProvider({ children }: { children: ReactNode }) {
    const [usersPresenceStatus, setUsersPresenceStatus] = useState<UserPresenceStatusType>({});

    const isUserOnline = useCallback((userId: number): boolean => {
        return usersPresenceStatus[userId] ?? false;
    }, [usersPresenceStatus]);


    const setUserPresence = useCallback((userId: number, status: boolean) => {
        setUsersPresenceStatus(prev => {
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
        setUsersPresenceStatus(prev => {
            let changed = false;
            const next = { ...prev };

            for (const userId of userIds) {
                if (!(userId in next)) {
                    next[userId] = false;
                    changed = true;
                }
            }

            return changed ? next : prev;
        });
    }, []);

    const realtimeValue = useMemo(() => ({
        seedUsers,
        isUserOnline,
        setUserPresence,
    }), [seedUsers, isUserOnline, setUserPresence]);


    return (
        <RealtimeContext value={realtimeValue}>
            {children}
        </RealtimeContext>
    )
}
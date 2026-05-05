import {RealtimeContext} from "./RealtimeContext.tsx";
import {useState, type ReactNode} from "react";
import type {UserPresenceStatusType} from "./realtimeTypes.ts";

export function RealtimeProvider({children}: { children: ReactNode }) {
    const [usersPresenceStatus, setUsersPresenceStatus] = useState<UserPresenceStatusType>({});

    function isUserOnline(userId: number): boolean {
        return usersPresenceStatus[userId] ?? false;
    }

    function setUserPresence(userId: number, status: boolean) {
        setUsersPresenceStatus(prev => ({
            ...prev,
            [userId]: status,
        }));
    }

    function seedUsers(userIds: number[]) {
        setUsersPresenceStatus(prev => {
            const next = { ...prev };

            for (const userId of userIds) {
                if (!(userId in next)) {
                    next[userId] = false;
                }
            }

            return next;
        });

    }

    return (
        <RealtimeContext value={{seedUsers, isUserOnline, setUserPresence}}>
            {children}
        </RealtimeContext>
    )
}
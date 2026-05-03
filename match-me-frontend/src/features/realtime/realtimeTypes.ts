export interface realtimeContextType {
    seedUsers: (userIds: [number]) => void;
    isUserOnline: (userId: number) => boolean;
    setUserPresence: (userId: number, status: boolean) => void;
}

export type UserPresenceStatusType = Partial<Record<number, boolean>>;
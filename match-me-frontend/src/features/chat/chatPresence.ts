import type {ChatSummary} from "./chatTypes.ts";

export function updateUserOnlineStatus(previousChats: ChatSummary[], userId: number, isOnline: boolean): ChatSummary[] {
    return previousChats.map((chat) => {
        if (chat.otherUserId === userId && chat.isOnline !== isOnline) {
            return {
                ...chat,
                isOnline
            }
        }
        return chat;
    });


}

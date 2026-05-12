export function deriveInitials(displayName: string): string {
    if (displayName.trim().includes(" ")) {
        return (displayName.trim()[0] + displayName.trim()[displayName.trim().lastIndexOf(" ") + 1]).toUpperCase()
    } else {
        return displayName.trim().slice(0, 2).toUpperCase();
    }
}


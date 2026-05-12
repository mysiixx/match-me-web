export const getArchetypeImageUrl = (archetype: string | null): string | undefined => {
    if (!archetype) return undefined;
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    return `${baseUrl}/avatars/${archetype.toUpperCase()}.png`;
};

export const getInitials = (displayName: string | undefined): string => {
    if (!displayName) return "";
    const trimmed = displayName.trim();
    if (trimmed.includes(" ")) {
        return (trimmed[0] + trimmed[trimmed.lastIndexOf(" ") + 1]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
};

export const getProfileDisplayImage = (
    safeImageUrl: string | undefined,
    archetype: string | null
): string | undefined => {
    if (safeImageUrl) return safeImageUrl;
    return getArchetypeImageUrl(archetype);
};
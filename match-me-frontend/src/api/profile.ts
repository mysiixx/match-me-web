import { authenticatedFormRequest, authenticatedRequest } from "./request.ts";

export type ConnectionType = "FRIENDSHIP" | "WORK" | "RELATIONSHIP" | "LEARNING" | "OTHER";

export const CONNECTION_TYPE_OPTIONS: Array<{ value: ConnectionType; label: string }> = [
    { value: "FRIENDSHIP", label: "Friendship" },
    { value: "WORK", label: "Work / networking" },
    { value: "RELATIONSHIP", label: "Relationship" },
    { value: "LEARNING", label: "Learning / collaboration" },
    { value: "OTHER", label: "Other" },
];

export interface UserProfileType {
    id: number;
    displayName: string;
    firstName?: string;
    lastName?: string;
    profilePictureUrl?: string;
    city?: string;
    birthDate?: string;
    aboutMe?: string;
    connectionType?: ConnectionType;
    archetype?: string;
}

export interface UpdateProfileRequestType {
    displayName: string;
    firstName?: string;
    lastName?: string;
    city?: string;
    birthDate?: string;
    aboutMe?: string;
    connectionType?: ConnectionType | "";
}

export async function getProfile(token: string): Promise<UserProfileType> {
    return authenticatedRequest("/me/profile", "GET", token, "json");
}

export async function updateProfile(token: string, data: UpdateProfileRequestType): Promise<UserProfileType> {
    return authenticatedRequest("/me/profile", "PATCH", token, "json", data);
}

export async function updateProfilePicture(token: string, file: File): Promise<UserProfileType> {
    const formData = new FormData();
    formData.append("file", file);

    return authenticatedFormRequest("/me/profile/picture", "PUT", token, "json", formData);
}

export async function deleteProfilePicture(token: string): Promise<UserProfileType> {
    return authenticatedRequest("/me/profile/picture", "DELETE", token, "json");
}

export async function getPublicProfile(token: string, userId: string): Promise<UserProfileType> {
    return authenticatedRequest(`/users/${userId}/profile`, "GET", token, "json");
}

export async function submitQuiz(token: string, answers: number[]) {
    return authenticatedRequest("/me/bio", "PUT", token, "json", { answers });
}

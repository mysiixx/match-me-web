import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import type {SxProps, Theme} from "@mui/material/styles";
import useProtectedImage from "../../hooks/useProtectedImage.ts";
import {deriveInitials} from "../../utils/deriveInitials.ts";

interface UserAvatarProps {
    displayName?: string;
    profilePictureUrl?: string;
    size?: number;
    showPresence?: boolean;
    isOnline?: boolean;
    sx?: SxProps<Theme>;
}

function UserAvatar({
    displayName,
    profilePictureUrl,
    size = 42,
    showPresence = false,
    isOnline = false,
    sx,
}: UserAvatarProps) {
    const protectedImageUrl = useProtectedImage(profilePictureUrl);
    const initials = displayName ? deriveInitials(displayName) : "";
    const badgeColor: "success" | "warning" = isOnline? "success" : "warning";

    const avatar = (
        <Avatar
            sx={[
                {
                    width: size,
                    height: size,
                    border: 3,
                    borderColor: "primary.main",
                },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
            alt={displayName}
            src={protectedImageUrl}
        >
            {initials}
        </Avatar>
    );

    if (!showPresence) return avatar;

    return (
        <Badge
            overlap="circular"
            anchorOrigin={{vertical: "bottom", horizontal: "right"}}
            badgeContent=""
            color={badgeColor}
        >
            {avatar}
        </Badge>
    );
}

export default UserAvatar;

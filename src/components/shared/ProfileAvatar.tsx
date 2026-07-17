"use client";

import { Avatar } from "@mui/material";

import type { AuthUser } from "@/src/lib/application/shared/authTypes";
import { AvatarSquareStyle } from "@/src/lib/application/shared/themes";

export interface ProfileAvatarProps {
  user: AuthUser;
  avatarSize?: { width: number; height: number };
}

const ProfileAvatar = ({ user, avatarSize }: ProfileAvatarProps) => {
  if (!user) return null;

  return user.picture ? (
    <Avatar
      variant="square"
      alt="User Picture"
      src={user.picture}
      sx={{
        ...AvatarSquareStyle,
        width: avatarSize?.width,
        height: avatarSize?.height,
      }}
    />
  ) : (
    <Avatar
      variant="square"
      sx={{
        ...AvatarSquareStyle,
        width: avatarSize?.width,
        height: avatarSize?.height,
      }}
    >
      {(user.name.givenName && user.name.givenName.charAt(0)) || ""}
      {(user.name.familyName && user.name.familyName.charAt(0)) || ""}
    </Avatar>
  );
};

export default ProfileAvatar;

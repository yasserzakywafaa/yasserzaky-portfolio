import "server-only";

import {
  getUserByUserId,
  saveUserDataToDb,
  updateUserInDb,
} from "../db/mongo";
import { getInitialUserData, type User } from "../types/user";
import type { GoogleOAuthProfile } from "./googleOAuth";

export const findOrCreateGoogleUser = async (
  profile: GoogleOAuthProfile,
): Promise<User> => {
  const existing = await getUserByUserId(profile.id);

  if (!existing) {
    const newUser: User = {
      ...getInitialUserData(),
      userId: profile.id,
      email: profile.email || "",
      name: {
        givenName: profile.given_name || "",
        familyName: profile.family_name || "",
      },
      picture: profile.picture || "",
    };

    const newUserId = await saveUserDataToDb(newUser);
    return {
      ...newUser,
      _id: newUserId,
    };
  }

  const updated = await updateUserInDb(existing._id?.toString() || "", {
    name: {
      givenName: profile.given_name || existing.name.givenName,
      familyName: profile.family_name || existing.name.familyName,
    },
    picture: profile.picture || existing.picture,
    lastLogin: new Date(),
  });

  return (updated as User) ?? existing;
};

import { NextRequest } from "next/server";
import { z } from "zod";

import { requireUserResponse } from "@/src/lib/server/auth/requireUser";
import { updateUserInDb } from "@/src/lib/server/db/mongo";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";
import {
  sanitizeUserForResponse,
  type User,
} from "@/src/lib/server/types/user";

export const runtime = "nodejs";

const updateSchema = z.object({
  preferences: z
    .object({
      theme: z.enum(["light", "dark"]).optional(),
      notifications: z.boolean().optional(),
      languagePreference: z.string().optional(),
    })
    .optional(),
  name: z
    .object({
      givenName: z.string().optional(),
      familyName: z.string().optional(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  const result = await requireUserResponse(request);
  if ("error" in result) {
    return result.error;
  }

  try {
    const body = updateSchema.parse(await request.json());
    const userId = result.user._id?.toString();
    if (!userId) {
      return jsonError("User id missing", 400);
    }

    const updated = (await updateUserInDb(userId, {
      ...(body.name
        ? {
            name: {
              givenName: body.name.givenName ?? result.user.name.givenName,
              familyName: body.name.familyName ?? result.user.name.familyName,
            },
          }
        : {}),
      ...(body.preferences
        ? {
            preferences: {
              theme:
                body.preferences.theme ??
                result.user.preferences?.theme ??
                "dark",
              notifications:
                body.preferences.notifications ??
                result.user.preferences?.notifications ??
                false,
              languagePreference:
                body.preferences.languagePreference ??
                result.user.preferences?.languagePreference,
            },
          }
        : {}),
    })) as User | null;

    if (!updated) {
      return jsonError("Failed to update user", 500);
    }

    return jsonOk({ user: sanitizeUserForResponse(updated) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return jsonError("Invalid request body", 400, error.issues);
    }
    console.error("update-user-info failed", error);
    return jsonError("Failed to update user", 500);
  }
}

import "server-only";

import type { NextRequest } from "next/server";

import { getUserById } from "../db/mongo";
import { jsonError } from "../http/responses";
import type { User } from "../types/user";
import { tokenService } from "./tokenService";

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export const getAccessTokenFromRequest = (
  request: NextRequest,
): string | undefined => {
  const cookieToken = request.cookies.get(tokenService.cookieNames.accessToken)
    ?.value;
  if (cookieToken) {
    return cookieToken;
  }

  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    return header.slice("Bearer ".length).trim();
  }

  return undefined;
};

export const requireUser = async (request: NextRequest): Promise<User> => {
  const accessToken = getAccessTokenFromRequest(request);
  if (!accessToken) {
    throw new AuthError("Authentication required");
  }

  let payload;
  try {
    payload = tokenService.verifyAccessToken(accessToken);
  } catch {
    throw new AuthError("Invalid or expired access token");
  }

  const user = await getUserById(payload.userId);
  if (!user) {
    throw new AuthError("User not found", 404);
  }

  return user;
};

export const requireUserResponse = async (request: NextRequest) => {
  try {
    const user = await requireUser(request);
    return { user };
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: jsonError(error.message, error.status) };
    }
    throw error;
  }
};

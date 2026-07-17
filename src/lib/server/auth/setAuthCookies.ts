import "server-only";

import type { NextResponse } from "next/server";
import type { TokenPair } from "@yasserzakywafaa/server-core";

import { tokenService } from "./tokenService";

const toNextCookieOptions = (options: {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: boolean | "lax" | "strict" | "none";
  maxAge?: number;
  path?: string;
}) => ({
  httpOnly: options.httpOnly ?? true,
  secure: options.secure ?? false,
  sameSite:
    options.sameSite === true
      ? ("strict" as const)
      : options.sameSite === false
        ? ("lax" as const)
        : (options.sameSite ?? "lax"),
  maxAge: options.maxAge !== undefined ? Math.floor(options.maxAge / 1000) : undefined,
  path: options.path ?? "/",
});

export const setAuthCookies = (
  response: NextResponse,
  tokens: TokenPair,
): void => {
  const names = tokenService.cookieNames;
  const options = toNextCookieOptions(tokenService.cookieOptions);

  response.cookies.set(names.accessToken, tokens.accessToken, options);
  response.cookies.set(names.refreshToken, tokens.refreshToken, {
    ...options,
    maxAge: 7 * 24 * 60 * 60,
  });
};

export const clearAuthCookies = (response: NextResponse): void => {
  const names = tokenService.cookieNames;
  const options = toNextCookieOptions(tokenService.clearCookieOptions);

  response.cookies.set(names.accessToken, "", { ...options, maxAge: 0 });
  response.cookies.set(names.refreshToken, "", { ...options, maxAge: 0 });
};

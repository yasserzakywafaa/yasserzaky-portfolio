import "server-only";

import {
  createTokenService,
  type RefreshTokenPayload,
  type TokenPair,
  type TokenPayload,
  type TokenService as CoreTokenService,
} from "@yasserzakywafaa/server-core";

import serverConfig from "../config";

type AccessTokenInput = Omit<TokenPayload, "iat" | "exp">;
type RefreshTokenInput = Omit<RefreshTokenPayload, "iat" | "exp">;

let coreTokenService:
  | CoreTokenService<TokenPayload, RefreshTokenPayload>
  | undefined;

const getCoreTokenService = (): CoreTokenService<
  TokenPayload,
  RefreshTokenPayload
> => {
  if (!serverConfig.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }

  coreTokenService ??= createTokenService<TokenPayload, RefreshTokenPayload>({
    jwtSecret: serverConfig.JWT_SECRET,
    environment: serverConfig.NODE_ENV,
    accessTokenExpiry: "15m",
    refreshTokenExpiry: "7d",
    cookies: {
      accessTokenName: "accessToken",
      refreshTokenName: "refreshToken",
      options: {
        httpOnly: true,
        secure: serverConfig.IS_PROD,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
      },
      clearOptions: {
        httpOnly: true,
        secure: serverConfig.IS_PROD,
        sameSite: "lax",
        path: "/",
      },
    },
  });

  return coreTokenService;
};

export const tokenService = {
  generateAccessToken(payload: AccessTokenInput): string {
    return getCoreTokenService().generateAccessToken(payload as TokenPayload);
  },

  generateRefreshToken(payload: RefreshTokenInput): string {
    return getCoreTokenService().generateRefreshToken(
      payload as RefreshTokenPayload,
    );
  },

  generateTokenPair(
    user: { userId: string; email: string },
    tokenVersion = 0,
  ): TokenPair {
    const accessTokenPayload: TokenPayload = {
      userId: user.userId,
      email: user.email,
    };
    const refreshTokenPayload: RefreshTokenPayload = {
      ...accessTokenPayload,
      tokenVersion,
    };
    return getCoreTokenService().generateTokenPair(
      accessTokenPayload,
      refreshTokenPayload,
    );
  },

  verifyAccessToken(token: string): TokenPayload {
    return getCoreTokenService().verifyAccessToken(token);
  },

  verifyRefreshToken(token: string): RefreshTokenPayload {
    return getCoreTokenService().verifyRefreshToken(token);
  },

  get cookieNames() {
    return getCoreTokenService().cookieNames;
  },

  get cookieOptions() {
    return getCoreTokenService().cookieOptions;
  },

  get clearCookieOptions() {
    return getCoreTokenService().clearCookieOptions;
  },
};

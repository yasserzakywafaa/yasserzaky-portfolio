import "server-only";

import serverConfig from "../config";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo";

export interface GoogleOAuthProfile {
  id: string;
  email: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  verified_email?: boolean;
}

export const getGoogleAuthorizeUrl = (state?: string): string => {
  if (!serverConfig.GOOGLE_OAUTH_CLIENT_ID) {
    throw new Error("GOOGLE_OAUTH_CLIENT_ID is required");
  }

  const params = new URLSearchParams({
    client_id: serverConfig.GOOGLE_OAUTH_CLIENT_ID,
    redirect_uri: serverConfig.OAUTH_CALLBACK_URL,
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
    ...(state ? { state } : {}),
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
};

export const exchangeGoogleCode = async (
  code: string,
): Promise<GoogleOAuthProfile> => {
  if (
    !serverConfig.GOOGLE_OAUTH_CLIENT_ID ||
    !serverConfig.GOOGLE_OAUTH_CLIENT_SECRET
  ) {
    throw new Error("Google OAuth credentials are required");
  }

  const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: serverConfig.GOOGLE_OAUTH_CLIENT_ID,
      client_secret: serverConfig.GOOGLE_OAUTH_CLIENT_SECRET,
      redirect_uri: serverConfig.OAUTH_CALLBACK_URL,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    const details = await tokenResponse.text();
    throw new Error(`Google token exchange failed: ${details}`);
  }

  const tokenJson = (await tokenResponse.json()) as {
    access_token: string;
  };

  const profileResponse = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });

  if (!profileResponse.ok) {
    const details = await profileResponse.text();
    throw new Error(`Google userinfo failed: ${details}`);
  }

  return (await profileResponse.json()) as GoogleOAuthProfile;
};

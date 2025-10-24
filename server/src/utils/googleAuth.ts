import { OAuth2Client } from "google-auth-library";

export const oAuth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export const getGoogleAuthUrl = () => {
  return oAuth2Client.generateAuthUrl({
    access_type: "offline",
    scope: ["https://www.googleapis.com/auth/calendar"],
    prompt: "consent",
  });
};

export const getGoogleTokens = async (code: string) => {
  const { tokens } = await oAuth2Client.getToken(code);
  return tokens;
};

export const refreshGoogleTokens = async (refreshToken: string) => {
  oAuth2Client.setCredentials({ refresh_token: refreshToken });

  const { credentials } = await oAuth2Client.refreshAccessToken();
  return credentials.access_token;
};

export const getUserInfo = async (accessToken: string) => {
  const userInfo = await oAuth2Client.getTokenInfo(accessToken);
  return userInfo;
};

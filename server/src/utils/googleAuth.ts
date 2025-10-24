import { google } from "googleapis";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "../../../.env") });

export const oAuth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export const getGoogleAuthUrl = () => {
  return oAuth2Client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/calendar",
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
    ],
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
  oAuth2Client.setCredentials({ access_token: accessToken });
  const oauth2 = google.oauth2({ version: "v2", auth: oAuth2Client });
  const { data } = await oauth2.userinfo.get();
  return {
    user_id: data.id,
    email: data.email,
  };
};

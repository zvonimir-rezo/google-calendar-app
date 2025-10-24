import { Router } from "express";
import {
  getGoogleAuthUrl,
  getGoogleTokens,
  getUserInfo,
} from "../utils/googleAuth";
import { UserModel } from "../models/User";
import { fetchEvents } from "../services/calendarService";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import { AuthRequest } from "../types";
import { authenticate } from "../middleware/auth";

dotenv.config({ path: path.join(__dirname, "../../../.env") });

const router = Router();

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

router.get("/google", (req, res) => {
  const authUrl = getGoogleAuthUrl();
  res.redirect(authUrl);
});

router.get("/google/callback", async (req, res) => {
  const { code } = req.query;
  const tokens = await getGoogleTokens(code as string);

  if (!tokens.access_token || !tokens.refresh_token) {
    return res.status(400).json({ error: "No tokens found" });
  }

  const userInfo = await getUserInfo(tokens.access_token);

  if (!userInfo.user_id || !userInfo.email) {
    return res.status(400).json({ error: "No user ID or email found" });
  }

  let user = await UserModel.findByGoogleId(userInfo.user_id);

  if (!user) {
    user = await UserModel.create(
      userInfo.user_id,
      userInfo.email,
      tokens.access_token,
      tokens.refresh_token
    );

    await fetchEvents(user);
  } else {
    user = await UserModel.updateTokens(
      user.id,
      tokens.access_token,
      tokens.refresh_token
    );
  }

  const jwtToken = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET as string,
    { expiresIn: "2h" }
  );

  res.cookie("auth_token", jwtToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 2, // 2 hours
    sameSite: "strict",
  });

  res.redirect(CLIENT_URL);
});

router.get("/me", authenticate, async (req: AuthRequest, res) => {
  res.json({
    id: req.user!.id,
    email: req.user!.email,
  });
});

router.post("/logout", (req, res) => {
  res.clearCookie("auth_token");
  res.json({ message: "Logged out successfully" });
});

export default router;

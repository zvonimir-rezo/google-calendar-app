import { Router } from "express";
import { getGoogleTokens, getUserInfo } from "../utils/googleAuth";
import { UserModel } from "../models/User";
import { fetchEvents } from "../services/calendarService";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const router = Router();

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
    process.env.JWT_SECRET as string
  );

  res.cookie("auth_token", jwtToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24, // 1 day
    sameSite: "strict",
  });

  res.redirect("/");
});

router.post("/logout", (req, res) => {
  res.clearCookie("auth_token");
  res.redirect("/");
});

export default router;

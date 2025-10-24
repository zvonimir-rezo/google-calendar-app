import pool from "../db";
import { User } from "../types";

export const UserModel = {
  async findById(id: number) {
    const user = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    return user.rows[0];
  },
  async findByGoogleId(googleId: string) {
    const user = await pool.query("SELECT * FROM users WHERE google_id = $1", [
      googleId,
    ]);
    return user.rows[0];
  },
  async create(
    googleId: string,
    email: string,
    accessToken: string,
    refreshToken: string
  ): Promise<User> {
    const user = await pool.query(
      "INSERT INTO users (google_id, email, access_token, refresh_token) VALUES ($1, $2, $3, $4) RETURNING *",
      [googleId, email, accessToken, refreshToken]
    );
    return user.rows[0];
  },
  async updateTokens(
    userId: number,
    accessToken: string,
    refreshToken: string
  ): Promise<User> {
    const user = await pool.query(
      "UPDATE users SET access_token = $1, refresh_token = $2 WHERE id = $3 RETURNING *",
      [accessToken, refreshToken, userId]
    );
    return user.rows[0];
  },
  async updateSyncToken(userId: number, syncToken: string): Promise<User> {
    const user = await pool.query(
      "UPDATE users SET sync_token = $1 WHERE id = $2 RETURNING *",
      [syncToken, userId]
    );
    return user.rows[0];
  },
};

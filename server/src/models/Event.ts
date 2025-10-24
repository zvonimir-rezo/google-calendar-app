import pool from "../db";
import { Event } from "../types";

export const EventModel = {
  async findByDateRange(
    userId: number,
    startDate: Date,
    endDate: Date
  ): Promise<Event[]> {
    const result = await pool.query<Event>(
      `SELECT * FROM events 
       WHERE user_id = $1 
       AND start_time >= $2 
       AND start_time < $3 
       ORDER BY start_time ASC`,
      [userId, startDate, endDate]
    );
    return result.rows;
  },

  async create(
    userId: number,
    googleEventId: string,
    name: string,
    startTime: string,
    endTime: string
  ): Promise<Event> {
    const result = await pool.query(
      `INSERT INTO events (user_id, google_event_id, name, start_time, end_time)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, googleEventId, name, startTime, endTime]
    );
    return result.rows[0];
  },

  async upsert(
    userId: number,
    googleEventId: string,
    name: string,
    startTime: string,
    endTime: string,
    updatedAt: string
  ): Promise<Event> {
    const result = await pool.query(
      `INSERT INTO events (user_id, google_event_id, name, start_time, end_time, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, google_event_id)
       DO UPDATE SET
         name = EXCLUDED.name,
         start_time = EXCLUDED.start_time,
         end_time = EXCLUDED.end_time,
         updated_at = EXCLUDED.updated_at
       RETURNING *`,
      [userId, googleEventId, name, startTime, endTime, updatedAt]
    );
    return result.rows[0];
  },

  async deleteAllForUser(userId: number): Promise<void> {
    await pool.query("DELETE FROM events WHERE user_id = $1", [userId]);
  },

  async deleteByGoogleEventId(
    userId: number,
    googleEventId: string
  ): Promise<void> {
    await pool.query(
      `DELETE FROM events WHERE user_id = $1 AND google_event_id = $2`,
      [userId, googleEventId]
    );
  },
};

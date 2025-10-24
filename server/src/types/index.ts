import { Request } from "express";

export interface User {
  id: number;
  google_id: string;
  email: string;
  access_token: string;
  refresh_token: string;
  sync_token?: string;
  created_at: Date;
}

export interface Event {
  id: number;
  user_id: number;
  google_event_id: string;
  name: string;
  start_time: Date;
  end_time: Date;
  updated_at?: Date;
  created_at: Date;
}

export interface AuthRequest extends Request {
  user?: User;
}

export interface JWTPayload {
  userId: number;
  email: string;
}

export interface CreateEventRequest {
  name: string;
  date: string;
  startTime: string;
  endTime: string;
}

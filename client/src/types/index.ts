export interface Event {
  id: number;
  user_id: number;
  google_event_id: string;
  name: string;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
}

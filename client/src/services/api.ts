const API_URL = "http://localhost:3000";

export const api = {
  async getCurrentUser() {
    const response = await fetch(`${API_URL}/api/auth/me`, {
      credentials: "include",
    });
    if (!response.ok) return null;
    return response.json();
  },
  async getEvents(days: number = 7) {
    const response = await fetch(`${API_URL}/api/events?days=${days}`, {
      credentials: "include",
    });
    if (!response.ok) throw new Error("Failed to fetch events");
    return response.json();
  },
  async refreshEvents() {
    const response = await fetch(`${API_URL}/api/events/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) throw new Error("Failed to refresh events");
    return response.json();
  },
  async logout() {
    const response = await fetch(`${API_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) throw new Error("Failed to logout");
  },
  async createEvent(name: string, startTime: string, endTime: string) {
    const response = await fetch(`${API_URL}/api/events`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, startTime, endTime }),
    });
    if (!response.ok) {
      throw new Error("Failed to create event");
    }
    return response.json();
  },
};

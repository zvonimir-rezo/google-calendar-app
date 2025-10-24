import type { Event } from "../types";

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const groupEventsByDay = (events: Event[]): Map<string, Event[]> => {
  const grouped = new Map<string, Event[]>();

  events.forEach((event) => {
    const date = new Date(event.start_time).toDateString();
    if (!grouped.has(date)) {
      grouped.set(date, []);
    }
    grouped.get(date)!.push(event);
  });

  return grouped;
};

export const groupEventsByWeek = (events: Event[]): Map<string, Event[]> => {
  const grouped = new Map<string, Event[]>();

  events.forEach((event) => {
    const date = new Date(event.start_time);
    const startOfWeek = new Date(date);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const weekKey = startOfWeek.toDateString();
    if (!grouped.has(weekKey)) {
      grouped.set(weekKey, []);
    }
    grouped.get(weekKey)!.push(event);
  });

  return grouped;
};

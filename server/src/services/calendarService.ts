import { Event, User } from "../types";
import { google } from "googleapis";
import { oAuth2Client } from "../utils/googleAuth";
import { EventModel } from "../models/Event";

export const fetchEvents = async (user: User) => {
  oAuth2Client.setCredentials({
    access_token: user.access_token,
    refresh_token: user.refresh_token,
  });

  const calendar = google.calendar({ version: "v3", auth: oAuth2Client });

  const now = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const sixMonthsFromNow = new Date();
  sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);

  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: sixMonthsAgo.toISOString(),
    timeMax: sixMonthsFromNow.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
  });

  const events = res.data.items || [];

  await EventModel.deleteAllForUser(user.id);

  for (const event of events) {
    if (
      !event.id ||
      !event.summary ||
      !event.start?.dateTime ||
      !event.end?.dateTime
    ) {
      continue;
    }

    await EventModel.create(
      user.id,
      event.id,
      event.summary,
      event.start.dateTime,
      event.end.dateTime
    );
  }

  return events;
};

export const getEventsForDateRange = async (
  user: User,
  startDate: Date,
  endDate: Date
): Promise<Event[]> => {
  return await EventModel.findByDateRange(user.id, startDate, endDate);
};

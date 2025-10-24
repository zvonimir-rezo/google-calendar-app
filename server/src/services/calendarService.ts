import { Event, User } from "../types";
import { google } from "googleapis";
import { oAuth2Client } from "../utils/googleAuth";
import { EventModel } from "../models/Event";
import { UserModel } from "../models/User";

export const fetchEvents = async (user: User) => {
  oAuth2Client.setCredentials({
    access_token: user.access_token,
    refresh_token: user.refresh_token,
  });

  const calendar = google.calendar({ version: "v3", auth: oAuth2Client });

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const sixMonthsFromNow = new Date();
  sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);

  const baseParams: Record<string, any> = {
    calendarId: "primary",
    singleEvents: true,
    showDeleted: true,
    maxResults: 2500,
  };

  const normalizeDateTime = (eventTime?: {
    dateTime?: string | null;
    date?: string | null;
  }) => {
    if (!eventTime) return null;
    if (eventTime.dateTime) return eventTime.dateTime;
    if (eventTime.date) {
      return `${eventTime.date}T00:00:00Z`;
    }
    return null;
  };

  const isWithinRange = (start: string) => {
    const startDate = new Date(start);
    return startDate >= sixMonthsAgo && startDate <= sixMonthsFromNow;
  };

  const processEvents = async (apiEvents: any[]) => {
    for (const event of apiEvents) {
      if (!event?.id) {
        continue;
      }

      if (event.status === "cancelled") {
        await EventModel.deleteByGoogleEventId(user.id, event.id);
        continue;
      }

      if (!event.summary) {
        continue;
      }

      const startDateTime = normalizeDateTime(event.start);
      const endDateTime = normalizeDateTime(event.end);

      if (!startDateTime || !endDateTime) {
        continue;
      }

      if (!isWithinRange(startDateTime)) {
        continue;
      }

      await EventModel.upsert(
        user.id,
        event.id,
        event.summary,
        startDateTime,
        endDateTime,
        event.updated || new Date().toISOString()
      );
    }
  };

  const fetchFromGoogle = async (params: Record<string, any>) => {
    let allEvents: any[] = [];
    let pageToken: string | undefined;
    let nextSyncToken: string | undefined;

    do {
      const response = await calendar.events.list({
        ...params,
        pageToken,
      });

      const pageEvents = response.data.items || [];
      allEvents = allEvents.concat(pageEvents);

      pageToken = response.data.nextPageToken || undefined;

      if (!pageToken && response.data.nextSyncToken) {
        nextSyncToken = response.data.nextSyncToken;
      }
    } while (pageToken);

    await processEvents(allEvents);

    if (nextSyncToken) {
      await UserModel.updateSyncToken(user.id, nextSyncToken);
    }

    return allEvents;
  };

  try {
    const params = { ...baseParams };

    if (user.sync_token) {
      params.syncToken = user.sync_token;
    }

    return await fetchFromGoogle(params);
  } catch (error: any) {
    if (error.code === 410 || error.message?.includes("sync token")) {
      await UserModel.updateSyncToken(user.id, "");

      const params = { ...baseParams };

      return await fetchFromGoogle(params);
    }

    throw error;
  }
};

export const getEventsForDateRange = async (
  user: User,
  startDate: Date,
  endDate: Date
): Promise<Event[]> => {
  return await EventModel.findByDateRange(user.id, startDate, endDate);
};

export const createEvent = async (
  user: User,
  name: string,
  startTime: string,
  endTime: string
): Promise<Event> => {
  oAuth2Client.setCredentials({
    access_token: user.access_token,
    refresh_token: user.refresh_token,
  });

  const calendar = google.calendar({ version: "v3", auth: oAuth2Client });

  const event = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: name,
      start: {
        dateTime: startTime,
        timeZone: "UTC",
      },
      end: {
        dateTime: endTime,
        timeZone: "UTC",
      },
    },
  });

  if (!event.data.id) {
    throw new Error("Failed to create event in Google Calendar");
  }

  const dbEvent = await EventModel.create(
    user.id,
    event.data.id,
    name,
    startTime,
    endTime
  );

  return dbEvent;
};

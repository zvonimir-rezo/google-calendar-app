import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { AuthRequest } from "../types";
import {
  fetchEvents,
  getEventsForDateRange,
  createEvent,
} from "../services/calendarService";

const router = Router();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res) => {
  try {
    const { days = "7" } = req.query;
    const daysNumber = parseInt(days as string);

    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + daysNumber);
    endDate.setHours(23, 59, 59, 999);

    const events = await getEventsForDateRange(req.user!, startDate, endDate);
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

router.post("/", async (req: AuthRequest, res) => {
  try {
    const { name, startTime, endTime } = req.body;

    if (!name || !startTime || !endTime) {
      return res.status(400).json({
        error: "Missing required fields: name, startTime, endTime",
      });
    }

    const event = await createEvent(req.user!, name, startTime, endTime);
    res.status(201).json(event);
  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({ error: "Failed to create event" });
  }
});

router.post("/refresh", async (req: AuthRequest, res) => {
  try {
    const events = await fetchEvents(req.user!);

    res.json({
      message: "Events refreshed successfully",
      count: events?.length || 0,
    });
  } catch (error) {
    console.error("Error refreshing events:", error);
    res.status(500).json({ error: "Failed to refresh events" });
  }
});

export default router;

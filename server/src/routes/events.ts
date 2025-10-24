import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { AuthRequest } from "../types";
import {
  fetchEvents,
  getEventsForDateRange,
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
    console.info("events", events);
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ error: "Failed to fetch events" });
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

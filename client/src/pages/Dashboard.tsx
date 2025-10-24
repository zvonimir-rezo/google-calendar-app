import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import {
  groupEventsByDay,
  groupEventsByWeek,
  formatFullDate,
} from "../utils/eventUtils";
import type { Event } from "../types";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  AppBar,
  Toolbar,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import RefreshIcon from "@mui/icons-material/Refresh";
import EventForm from "../components/EventForm";
import EventCard from "../components/EventCard";

export default function Dashboard() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState<number>(7);
  const [userEmail, setUserEmail] = useState<string>("");

  const checkAuth = useCallback(async () => {
    const user = await api.getCurrentUser();
    if (!user) {
      navigate("/login");
      return;
    }
    setUserEmail(user.email);
  }, [navigate]);

  const loadEvents = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await api.getEvents(dateRange);
      setEvents(data);
    } catch (error) {
      console.error("Error loading events:", error);
    } finally {
      setIsLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    checkAuth();
    loadEvents();
  }, [checkAuth, loadEvents]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleRefresh = async () => {
    try {
      setIsLoading(true);
      await api.refreshEvents();
      await loadEvents();
    } catch (error) {
      console.error("Error refreshing events:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      navigate("/login");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleEventCreated = (newEvent: Event) => {
    setEvents((prevEvents) => {
      const updatedEvents = [...prevEvents, newEvent].sort(
        (a, b) =>
          new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
      );
      return updatedEvents;
    });
  };

  const renderEvents = () => {
    if (isLoading) {
      return (
        <Box>
          <CircularProgress />
          <Typography color="text.secondary">Loading events...</Typography>
        </Box>
      );
    }

    if (events.length === 0) {
      return (
        <Typography color="text.secondary">
          No events found for the selected date range.
        </Typography>
      );
    }

    const groupedEvents =
      dateRange === 30 ? groupEventsByWeek(events) : groupEventsByDay(events);
    return (
      <Box>
        {Array.from(groupedEvents.entries()).map(([groupKey, groupEvents]) => (
          <Box key={groupKey} sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              {dateRange === 30
                ? `Week of ${new Date(groupKey).toLocaleDateString()}`
                : formatFullDate(groupEvents[0].start_time)}
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {groupEvents.map((event: Event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  showDate={dateRange === 30}
                />
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
            Google Calendar
          </Typography>
          <Typography variant="body2">{userEmail}</Typography>
          <Button
            color="inherit"
            onClick={handleLogout}
            startIcon={<LogoutIcon />}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container>
        <EventForm onEventCreated={handleEventCreated} />

        <Box sx={{ mb: 3, display: "flex", gap: 2, alignItems: "center" }}>
          <ToggleButtonGroup
            value={dateRange}
            exclusive
            onChange={(_, value) => value && setDateRange(value)}
          >
            <ToggleButton value={1}>1 Day</ToggleButton>
            <ToggleButton value={7}>7 Days</ToggleButton>
            <ToggleButton value={30}>30 Days</ToggleButton>
          </ToggleButtonGroup>

          <Button
            variant="outlined"
            onClick={handleRefresh}
            disabled={isLoading}
            startIcon={
              isLoading ? <CircularProgress size={20} /> : <RefreshIcon />
            }
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </Box>

        {renderEvents()}
      </Container>
    </Box>
  );
}

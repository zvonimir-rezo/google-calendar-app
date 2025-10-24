import { Card, CardContent, Typography, Box } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import type { Event } from "../types";
import { formatDate } from "../utils/eventUtils";

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">{event.name}</Typography>
        <Box>
          <AccessTimeIcon fontSize="small" />
          <Typography variant="body2">
            {formatDate(event.start_time)} - {formatDate(event.end_time)}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

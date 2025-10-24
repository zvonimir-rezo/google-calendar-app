import { Card, CardContent, Typography, Box } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import type { Event } from "../types";
import { formatDate, formatDateTime } from "../utils/eventUtils";

interface EventCardProps {
  event: Event;
  showDate?: boolean;
}

export default function EventCard({ event, showDate = false }: EventCardProps) {
  const formatFunction = showDate ? formatDateTime : formatDate;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6">{event.name}</Typography>
        <Box>
          <AccessTimeIcon fontSize="small" />
          <Typography variant="body2">
            {formatFunction(event.start_time)} -{" "}
            {formatFunction(event.end_time)}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

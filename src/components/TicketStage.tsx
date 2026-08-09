import { Button, Card, CardContent, Typography } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { useUnit } from "effector-react";
import { session } from "../session";
import type { ZestiState } from "../lib/types";

export default function TicketStage() {
  const state = useUnit(session.$state) as ZestiState | null;
  const peerId = useUnit(session.$peerId);

  if (!state) return null;
  const isPO = state.hostPeerId === peerId;
  const activeTicket = state.tickets.find((t) => t.id === state.activeTicketId);
  const turn = state.turns.at(-1);
  const inVoting = turn?.status === "voting" || turn?.status === "revealed";

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        {activeTicket ? (
          <>
            <Typography variant="overline" color="text.secondary">
              Active ticket
            </Typography>
            <Typography variant="h5">{activeTicket.title}</Typography>
            {activeTicket.notes && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {activeTicket.notes}
              </Typography>
            )}
            {isPO && !inVoting && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<PlayArrowIcon />}
                sx={{ mt: 2 }}
                onClick={() => session.events.startRound(activeTicket.id)}
              >
                Start voting
              </Button>
            )}
          </>
        ) : (
          <Typography color="text.secondary">
            {isPO
              ? "Select a ticket from the sidebar to begin"
              : "Waiting for the PO to select a ticket…"}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

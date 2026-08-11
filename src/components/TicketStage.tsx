import { useEffect, useRef } from "react";
import { Button, Card, CardContent, Typography } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { useUnit } from "effector-react";
import { session, useMostRecentTurnActiveTicket } from "../session";
import type { Ticket } from "../lib/types";
import {
  $jiraHost,
  $jiraToken,
  extractJiraDescription,
  fetchJiraTicketFx,
  jiraConfigured,
} from "../lib/jira";
import { useSessionState } from "@quentinv/chorus";
import { $identity } from "../lib/identity";

export default function TicketStage() {
  const state = useSessionState();
  const identity = useUnit($identity);
  const jiraHost = useUnit($jiraHost);
  const jiraToken = useUnit($jiraToken);
  const fetchedRef = useRef<Set<string>>(new Set());

  const isPO = state?.hostId === identity?.id;
  const activeTicket = state?.tickets.find(
    (t: Ticket) => t.id === state?.activeTicketId,
  );

  const turn = useMostRecentTurnActiveTicket();
  const inVoting = turn?.status === "voting";

  // PO: when a ticket is selected and Jira is configured, fetch the
  // description from Jira and store it in the shared ticket state.
  useEffect(() => {
    if (!isPO || !activeTicket) return;
    if (activeTicket.description) return;
    if (fetchedRef.current.has(activeTicket.id)) return;
    if (!jiraConfigured(jiraHost, jiraToken)) return;

    fetchedRef.current.add(activeTicket.id);

    fetchJiraTicketFx({
      host: jiraHost,
      token: jiraToken,
      issueKey: activeTicket.title,
    })
      .then((issue) => {
        const description = extractJiraDescription(issue.fields?.description);
        if (description) {
          session.events.updateTicket({
            id: activeTicket.id,
            patch: { description },
          });
        }
      })
      .catch(() => {
        // Allow retry on next selection if the fetch failed.
        fetchedRef.current.delete(activeTicket.id);
      });
  }, [isPO, activeTicket, jiraHost, jiraToken]);

  if (!state) return null;

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        {activeTicket ? (
          <>
            <Typography variant="overline" color="text.secondary">
              Active ticket
            </Typography>
            <Typography variant="h5">{activeTicket.title}</Typography>
            {activeTicket.description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1, whiteSpace: "pre-wrap" }}
              >
                {activeTicket.description}
              </Typography>
            )}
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

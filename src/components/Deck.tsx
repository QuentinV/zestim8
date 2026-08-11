import { Box, Stack, Typography } from "@mui/material";
import { session, useMostRecentTurnActiveTicket } from "../session";
import { getSuite } from "../lib/suites";
import Card from "./Card";
import RevealPanel from "./RevealPanel";
import { useSessionState } from "@quentinv/chorus";
import { useUnit } from "effector-react";
import { $identity } from "../lib/identity";

export default function Deck() {
  const state = useSessionState();
  const identify = useUnit($identity);
  const turn = useMostRecentTurnActiveTicket();

  if (!state) return null;

  const isPO = state.hostId === identify?.id;
  const suite = getSuite(state.meta.suite);
  const myVote = turn?.participants[identify?.id ?? ""];

  // No active round yet for this ticket.
  if (!turn || turn.status === "idle") {
    return (
      <Typography color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
        {isPO
          ? "Start a round to begin voting"
          : "Waiting for the PO to start a round…"}
      </Typography>
    );
  }

  // Revealed: show all votes with flip animation + stats for this ticket.
  if (turn.status === "revealed") {
    const participants = Object.values(state.participants).filter(
      (p: any) => !state.kicked.includes(p.id),
    );
    const voters = participants.filter(
      (p: any) => turn.participants[p.id] !== undefined,
    );
    return (
      <Box>
        <RevealPanel />
        <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", mt: 2 }}>
          {voters.map((p: any, i) => (
            <Box key={p.id} sx={{ textAlign: "center" }}>
              <Card value={turn.participants[p.id]} revealed delay={i * 120} />
              <Typography variant="caption" color="text.secondary">
                {p.name}
              </Typography>
            </Box>
          ))}
        </Stack>
      </Box>
    );
  }

  // Voting: devs pick a card (UI-blind). PO sees only the deck, not values.
  return (
    <Box>
      <Typography variant="overline" color="text.secondary">
        {isPO ? "Voting in progress…" : "Pick your estimate"}
      </Typography>
      <Stack
        direction="row"
        spacing={1.5}
        sx={{
          flexWrap: "wrap",
          mt: 1,
          justifyContent: { xs: "center", md: "flex-start" },
        }}
      >
        {suite.cards.map((value) => (
          <Card
            key={String(value)}
            value={value}
            selected={myVote === value}
            disabled={isPO}
            revealed={!isPO}
            onClick={() =>
              identify?.id &&
              session.events.submitVote({
                participantId: identify?.id,
                vote: value,
              })
            }
          />
        ))}
      </Stack>
      {!isPO && myVote !== undefined && (
        <Typography color="success.main" sx={{ mt: 2 }}>
          ✓ You voted — waiting for the others…
        </Typography>
      )}
    </Box>
  );
}

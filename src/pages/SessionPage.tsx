import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { session } from "../session";
import { useUnit } from "effector-react";
import { $identity } from "../lib/identity";
import type { ZestiParticipant, ZestiState } from "../lib/types";
import SessionLayout from "../components/SessionLayout";

export default function SessionPage() {
  const { sessionId, hostPeerId } = useParams();
  const identity = useUnit($identity);
  const peerId = useUnit(session.$peerId);
  const state = useUnit(session.$state);

  // Host: initialize the session (async). Dev: join via joinFx.
  useEffect(() => {
    if (!sessionId) return;
    if (hostPeerId) {
      session.joinFx({ objectId: sessionId, peerId: hostPeerId });
    } else {
      session.init(sessionId);
    }
  }, [sessionId, hostPeerId]);

  // Host: once connected (peerId ready) and no state yet, create the initial
  // session state with the host as PO.
  useEffect(() => {
    if (!sessionId || hostPeerId) return;
    if (!peerId || state) return;
    const participant: ZestiParticipant = {
      id: peerId,
      name: identity?.name || "PO",
      ready: false,
      role: "po",
    };
    const initialState: ZestiState = {
      id: sessionId,
      participants: { [participant.id]: participant },
      turns: [],
      status: "lobby",
      createdAt: Date.now(),
      meta: {
        title: "Planning Poker",
        estimateType: "story-points",
        suite: "fibonacci",
        createdAt: Date.now(),
      },
      tickets: [],
      activeTicketId: null,
      hostPeerId: participant.id,
      kicked: [],
    };
    session.events.updateState(initialState);
  }, [sessionId, hostPeerId, peerId, state, identity?.name]);

  // Dev: once connected, register the local participant in the session.
  useEffect(() => {
    if (!peerId || !identity || !state || hostPeerId === undefined) return;
    const participant: ZestiParticipant = {
      id: peerId,
      name: identity.name,
      ready: false,
      role: identity.role,
    };
    session.events.joinSession({ participant });
  }, [peerId, identity, state?.id, hostPeerId]);

  if (!sessionId) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography>Missing session id</Typography>
      </Box>
    );
  }

  if (!peerId || !state) {
    return (
      <Box sx={{ p: 8, textAlign: "center" }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }} color="text.secondary">
          Connecting to session…
        </Typography>
      </Box>
    );
  }

  // Kicked user — show a removed screen.
  const zestiState = state as ZestiState;
  if (peerId && zestiState.kicked.includes(peerId)) {
    return (
      <Box sx={{ p: 8, textAlign: "center" }}>
        <Typography variant="h4" color="error">
          You have been removed
        </Typography>
        <Typography sx={{ mt: 2 }} color="text.secondary">
          The Product Owner removed you from this session.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          sx={{ mt: 3 }}
          onClick={() => (window.location.hash = "#/")}
        >
          Back to home
        </Button>
      </Box>
    );
  }

  return (
    <session.Provider>
      <SessionLayout />
    </session.Provider>
  );
}

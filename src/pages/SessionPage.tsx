import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { session } from "../session";
import { useUnit } from "effector-react";
import type { ZestiState } from "../lib/types";
import SessionLayout from "../components/SessionLayout";
import { $identity } from "../lib/identity";

const CONNECT_TIMEOUT_MS = 15000;

export default function SessionPage() {
  const { sessionId } = useParams();
  const peerId = useUnit(session.$peerId);
  const state = useUnit(session.$state);
  const [timedOut, setTimedOut] = useState(false);
  const identity = useUnit($identity);
  const id = identity?.id ?? "";

  useEffect(() => {
    if (!sessionId) return;
    session.init(sessionId);
  }, [sessionId]);

  // Connection timeout: if we never get a peerId, show an error.
  useEffect(() => {
    if (peerId) {
      setTimedOut(false);
      return;
    }
    const t = setTimeout(() => setTimedOut(true), CONNECT_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [peerId]);

  if (!sessionId) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography>Missing session id</Typography>
      </Box>
    );
  }

  // Kicked user — show a removed screen.
  const zestiState = state as ZestiState | null;
  if (zestiState && zestiState.kicked.includes(id)) {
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

  // No peerId yet — connecting or timed out.
  if (!peerId || !state?.participants?.[id]) {
    return (
      <Box sx={{ p: 8, textAlign: "center" }}>
        {timedOut ? (
          <>
            <Typography variant="h5" color="error">
              Couldn't connect
            </Typography>
            <Button
              variant="contained"
              color="primary"
              sx={{ mt: 3 }}
              onClick={() => (window.location.hash = "#/")}
            >
              Back to home
            </Button>
          </>
        ) : (
          <>
            <CircularProgress />
            <Typography sx={{ mt: 2 }} color="text.secondary">
              Connecting to session…
            </Typography>
          </>
        )}
      </Box>
    );
  }

  return (
    <session.Provider>
      <SessionLayout />
    </session.Provider>
  );
}

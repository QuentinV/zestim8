import {
  Avatar,
  Box,
  Chip,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { session, useMostRecentTurnActiveTicket } from "../session";
import { useSessionState } from "@quentinv/chorus";
import { useUnit } from "effector-react";
import { $identity } from "../lib/identity";

export default function Roster() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const state = useSessionState();
  const identity = useUnit($identity);

  const turn = useMostRecentTurnActiveTicket();

  if (!state) return null;
  const isPO = state.hostId === identity?.id;
  const participants = Object.values(state.participants).filter(
    (p: any) => !state.kicked.includes(p.id),
  );

  return (
    <Box
      sx={{
        px: 2,
        py: 1,
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        gap: 1,
        overflowX: "auto",
        bgcolor: "#161616",
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
        Players
      </Typography>
      <Stack direction="row" spacing={1}>
        {participants.map((p: any) => {
          const isSelf = p.id === identity?.id;
          const hasVoted =
            turn?.status === "voting" && turn.participants[p.id] !== undefined;
          const isRevealed = turn?.status === "revealed";
          return (
            <Tooltip
              key={p.id}
              title={`${p.name}${isSelf ? " (you)" : ""} — ${
                p.role === "po" ? "Product Owner" : "Developer"
              }`}
            >
              <Chip
                size={isMobile ? "small" : "medium"}
                avatar={
                  <Avatar
                    sx={{
                      bgcolor: p.role === "po" ? "#7C4DFF" : "#5E35B1",
                    }}
                  >
                    {p.name.charAt(0).toUpperCase()}
                  </Avatar>
                }
                label={p.name}
                color={p.role === "po" ? "primary" : "default"}
                variant={isSelf ? "filled" : "outlined"}
                icon={
                  isRevealed ? (
                    <span>✓</span>
                  ) : hasVoted ? (
                    <span>✓</span>
                  ) : (
                    <span>⏳</span>
                  )
                }
                onDelete={
                  isPO && !isSelf && p.role === "dev"
                    ? () => session.events.kickUser(p.id)
                    : undefined
                }
                deleteIcon={
                  isPO && !isSelf && p.role === "dev" ? (
                    <CloseIcon />
                  ) : undefined
                }
                sx={{
                  "& .MuiChip-icon": {
                    color: hasVoted || isRevealed ? "#4CAF50" : "#B0B0B0",
                  },
                }}
              />
            </Tooltip>
          );
        })}
      </Stack>
    </Box>
  );
}

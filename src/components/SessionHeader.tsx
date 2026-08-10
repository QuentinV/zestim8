import {
  AppBar,
  Box,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ListAltIcon from "@mui/icons-material/ListAlt";
import { useSessionId, useSessionPeerId } from "@quentinv/chorus";
import { encodeJoinCode } from "../lib/joinCode";

interface SessionHeaderProps {
  onToggleTickets?: () => void;
}

export default function SessionHeader({ onToggleTickets }: SessionHeaderProps) {
  const sessionId = useSessionId();
  const peerId = useSessionPeerId();

  const joinCode = sessionId && peerId ? encodeJoinCode(sessionId, peerId) : "";

  const copyJoinCode = () => {
    if (joinCode) navigator.clipboard?.writeText(joinCode);
  };

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar sx={{ gap: 1 }}>
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, whiteSpace: "nowrap" }}
        >
          🍋 ZestiM8
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          {/* Tickets toggle — mobile only (opens drawer) */}
          {onToggleTickets && (
            <Tooltip title="Tickets">
              <IconButton
                color="inherit"
                onClick={onToggleTickets}
                sx={{ display: { xs: "inline-flex", md: "none" } }}
              >
                <ListAltIcon />
              </IconButton>
            </Tooltip>
          )}

          {/* Copy join code — always available (handy on phones) */}
          <Tooltip title={joinCode ? "Copy join code" : "Not connected yet"}>
            <span>
              <IconButton
                color="inherit"
                onClick={copyJoinCode}
                disabled={!joinCode}
              >
                <ContentCopyIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

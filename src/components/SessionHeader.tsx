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
import { QRCode, useSessionId, useSessionPeerId } from "@quentinv/chorus";

interface SessionHeaderProps {
  onToggleTickets?: () => void;
}

export default function SessionHeader({ onToggleTickets }: SessionHeaderProps) {
  const sessionId = useSessionId();
  const peerId = useSessionPeerId();

  const joinUrl =
    sessionId && peerId
      ? `${location.origin}${location.pathname}#/${sessionId}/${peerId}`
      : "";

  const copyLink = () => {
    if (joinUrl) navigator.clipboard?.writeText(joinUrl);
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

          {/* Copy join link — always available (handy on phones) */}
          <Tooltip title={joinUrl ? "Copy join link" : "Not connected yet"}>
            <span>
              <IconButton
                color="inherit"
                onClick={copyLink}
                disabled={!joinUrl}
              >
                <ContentCopyIcon />
              </IconButton>
            </span>
          </Tooltip>

          {/* QR code — desktop only (phones use the link / are already connected) */}
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <QRCode bgColor="#121212" fgColor="#7C4DFF" title="Scan to join" />
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

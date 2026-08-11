import { useState } from "react";
import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { v4 as uuid } from "uuid";
import { session } from "../session";
import JiraSettings from "./JiraSettings";
import { useSessionState } from "@quentinv/chorus";
import { useUnit } from "effector-react";
import { $identity } from "../lib/identity";

/**
 * The ticket list content, reusable across the desktop fixed sidebar and the
 * mobile drawer. Renders ticket CRUD (PO) + selection.
 */
export function TicketListContent() {
  const state = useSessionState();
  const identity = useUnit($identity);
  const [title, setTitle] = useState("");

  if (!state) return null;
  const isPO = state.hostId === identity?.id;

  const addTicket = () => {
    const t = title.trim();
    if (!t) return;
    session.events.addTicket({ id: uuid(), title: t });
    setTitle("");
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= state.tickets.length) return;
    session.events.reorderTickets({ from, to });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ p: 2, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography variant="h6">Tickets</Typography>
        {isPO && (
          <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
            <TextField
              size="small"
              placeholder="New ticket…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTicket()}
              fullWidth
            />
            <IconButton
              color="primary"
              onClick={addTicket}
              disabled={!title.trim()}
            >
              <AddIcon />
            </IconButton>
          </Box>
        )}
      </Box>
      <List sx={{ flex: 1, overflow: "auto" }}>
        {state.tickets.map((t: any, i: number) => (
          <ListItem
            key={t.id}
            disablePadding
            secondaryAction={
              isPO ? (
                <Box>
                  <IconButton
                    size="small"
                    onClick={() => move(i, i - 1)}
                    disabled={i === 0}
                  >
                    <ArrowUpwardIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => move(i, i + 1)}
                    disabled={i === state.tickets.length - 1}
                  >
                    <ArrowDownwardIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => session.events.removeTicket(t.id)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              ) : null
            }
          >
            <ListItemButton
              selected={state.activeTicketId === t.id}
              onClick={() => isPO && session.events.selectTicket(t.id)}
            >
              <ListItemText
                primary={t.title}
                primaryTypographyProps={{ noWrap: true }}
              />
            </ListItemButton>
          </ListItem>
        ))}
        {state.tickets.length === 0 && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ p: 2, textAlign: "center" }}
          >
            {isPO ? "Add a ticket to start" : "Waiting for PO to add tickets…"}
          </Typography>
        )}
      </List>
      {isPO && <JiraSettings />}
    </Box>
  );
}

/** Desktop fixed sidebar. */
export default function TicketSidebar() {
  return (
    <Box
      sx={{
        width: 280,
        borderRight: "1px solid rgba(255,255,255,0.08)",
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        bgcolor: "#1A1A1A",
      }}
    >
      <TicketListContent />
    </Box>
  );
}

import { useState } from "react";
import {
  Box,
  Collapse,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useUnit } from "effector-react";
import { $jiraHost, $jiraToken, setJiraHost, setJiraToken } from "../lib/jira";

/**
 * Jira connection settings for the PO. Stored in localStorage only —
 * never shared through the P2P session state.
 */
export default function JiraSettings() {
  const host = useUnit($jiraHost);
  const token = useUnit($jiraToken);
  const [open, setOpen] = useState(false);

  return (
    <Box
      sx={{
        borderTop: "1px solid rgba(255,255,255,0.08)",
        p: 1.5,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <SettingsIcon fontSize="small" color="action" />
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ flexGrow: 1 }}
        >
          Jira
        </Typography>
        <Tooltip title={open ? "Hide Jira settings" : "Configure Jira"}>
          <IconButton size="small" onClick={() => setOpen((o) => !o)}>
            {open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      <Collapse in={open}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
          <TextField
            size="small"
            label="Jira host"
            placeholder="https://jira.company.com"
            value={host}
            onChange={(e) => setJiraHost(e.target.value)}
            fullWidth
          />
          <TextField
            size="small"
            label="Personal token"
            type="password"
            placeholder="Paste your Jira PAT"
            value={token}
            onChange={(e) => setJiraToken(e.target.value)}
            fullWidth
          />
          <Typography variant="caption" color="text.secondary">
            Stored locally in your browser only — never shared with the session.
          </Typography>
        </Box>
      </Collapse>
    </Box>
  );
}

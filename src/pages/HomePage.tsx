import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Stack,
  TextField,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { v4 as uuid } from "uuid";
import { session } from "../session";
import { setIdentity } from "../lib/identity";
import type { Role } from "../lib/identity";
import Footer from "../components/Footer";

export default function HomePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("dev");
  const [joinInput, setJoinInput] = useState("");

  const createSession = () => {
    const participantName = name.trim() || "PO";
    setIdentity({ name: participantName, role: "po" });
    const sessionId = uuid();
    session.init(sessionId);
    navigate(`/${sessionId}`);
  };

  const joinSession = () => {
    const participantName = name.trim() || "Player";
    setIdentity({ name: participantName, role: "dev" });
    const input = joinInput.trim();
    if (!input) return;

    // Accept either a full join link (#/sessionId/hostPeerId) or a bare session id.
    const hashMatch = input.match(/#\/([^/]+)(?:\/([^/]+))?/);
    const sessionId = hashMatch?.[1] ?? input;
    const hostPeerId = hashMatch?.[2];
    navigate(hostPeerId ? `/${sessionId}/${hostPeerId}` : `/${sessionId}`);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Container maxWidth="sm" sx={{ py: 8, flex: 1 }}>
        <Stack spacing={4} alignItems="center">
          <Box textAlign="center">
            <Typography variant="h2" color="primary">
              🍋 ZestiM8
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Estimate with Zest — serverless planning poker
            </Typography>
          </Box>

          <Card sx={{ width: "100%" }}>
            <CardContent>
              <Stack spacing={2}>
                <TextField
                  label="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  fullWidth
                />
                <ToggleButtonGroup
                  exclusive
                  value={role}
                  onChange={(_, v) => v && setRole(v)}
                  fullWidth
                >
                  <ToggleButton value="dev">Developer</ToggleButton>
                  <ToggleButton value="po">Product Owner</ToggleButton>
                </ToggleButtonGroup>

                {role === "po" ? (
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    onClick={createSession}
                  >
                    Create session
                  </Button>
                ) : (
                  <Stack spacing={1}>
                    <TextField
                      label="Join link or session ID"
                      placeholder="#/sessionId/hostPeerId"
                      value={joinInput}
                      onChange={(e) => setJoinInput(e.target.value)}
                      fullWidth
                    />
                    <Button
                      variant="contained"
                      color="primary"
                      size="large"
                      onClick={joinSession}
                      disabled={!joinInput.trim()}
                    >
                      Join session
                    </Button>
                  </Stack>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
      <Footer />
    </Box>
  );
}

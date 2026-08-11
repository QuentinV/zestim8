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
import { $identity, setIdentity } from "../lib/identity";
import type { Role } from "../lib/identity";
import { decodeJoinCode } from "../lib/joinCode";
import Footer from "../components/Footer";
import { session } from "../session";
import { ZestiState } from "../lib/types";
import { useUnit } from "effector-react";

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const identity = useUnit($identity);
  const [name, setName] = useState(identity?.name);
  const [role, setRole] = useState<Role>("dev");
  const [joinInput, setJoinInput] = useState("");

  const createSession = () => {
    const ident = {
      id: uuid(),
      ...identity,
      name: name?.trim() || "PO",
      role: "po" as Role,
    };
    setIdentity(ident);

    const sessionId = uuid();

    const initialState: ZestiState = {
      id: sessionId,
      participants: { [ident.id]: { ...ident, ready: true } },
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
      hostId: ident.id,
      kicked: [],
    };

    session.events.updateState(initialState);

    navigate(`/${sessionId}`);
  };

  const joinSession = async () => {
    const ident = {
      id: uuid(),
      ...identity,
      name: name?.trim() || "Player",
      role: "dev" as Role,
    };
    setIdentity(ident);

    const decoded = decodeJoinCode(joinInput);
    if (!decoded) return;

    await session.joinFx({
      objectId: decoded.sessionId,
      peerId: decoded.peerId,
    });

    navigate(`/${decoded.sessionId}`);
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
                      label="Join code"
                      placeholder="Paste the join code here"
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
};

export default HomePage;

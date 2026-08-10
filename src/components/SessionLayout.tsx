import { useState } from "react";
import {
  Box,
  CircularProgress,
  Drawer,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useUnit } from "effector-react";
import { session } from "../session";
import SessionHeader from "./SessionHeader";
import Roster from "./Roster";
import TicketSidebar, { TicketListContent } from "./TicketSidebar";
import TicketStage from "./TicketStage";
import Deck from "./Deck";
import Footer from "./Footer";

export default function SessionLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [ticketsOpen, setTicketsOpen] = useState(false);
  const state = useUnit(session.$state);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100dvh",
        overflow: "hidden",
      }}
    >
      <SessionHeader
        onToggleTickets={isMobile ? () => setTicketsOpen(true) : undefined}
      />

      <Roster />

      <Box sx={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Desktop: fixed sidebar (hidden on mobile) */}
        <TicketSidebar />

        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "auto",
            p: { xs: 1.5, sm: 3 },
          }}
        >
          {state ? (
            <>
              <TicketStage />
              <Deck />
            </>
          ) : (
            <Box sx={{ p: 8, textAlign: "center" }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }} color="text.secondary">
                Waiting for the host to share the session…
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      <Footer />

      {/* Mobile: tickets drawer */}
      <Drawer
        anchor="left"
        open={isMobile && ticketsOpen}
        onClose={() => setTicketsOpen(false)}
        PaperProps={{ sx: { width: 280, bgcolor: "#1A1A1A" } }}
      >
        <TicketListContent />
      </Drawer>
    </Box>
  );
}

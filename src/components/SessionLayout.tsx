import { useState } from "react";
import { Box, Drawer, useMediaQuery, useTheme } from "@mui/material";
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
          <TicketStage />
          <Deck />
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

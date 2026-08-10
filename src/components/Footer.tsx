import { Box, Link, Typography } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        py: 1.5,
        px: 2,
        borderTop: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        flexWrap: "wrap",
        bgcolor: "#161616",
      }}
    >
      <Typography variant="caption" color="text.secondary">
        © Copyright - Quentin Vanhauteghem 2026
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Built with{" "}
        <Link
          href="https://www.npmjs.com/package/@quentinv/chorus"
          target="_blank"
          rel="noopener noreferrer"
          color="primary"
          underline="hover"
        >
          Chorus
        </Link>{" "}
        — serverless P2P state sync
      </Typography>
    </Box>
  );
}

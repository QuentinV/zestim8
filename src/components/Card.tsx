import { Box, Typography } from "@mui/material";
import type { VoteValue } from "../lib/types";
import { formatVote } from "../lib/suites";

interface CardProps {
  value: VoteValue;
  selected?: boolean;
  revealed?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  /** Stagger delay for the reveal flip animation (ms). */
  delay?: number;
}

export default function Card({
  value,
  selected,
  revealed,
  onClick,
  disabled,
  delay = 0,
}: CardProps) {
  const interactive = !!onClick && !disabled;

  return (
    <Box
      onClick={interactive ? onClick : undefined}
      sx={{
        width: { xs: 52, sm: 72 },
        height: { xs: 72, sm: 100 },
        perspective: 600,
        cursor: interactive ? "pointer" : "default",
        transition: "transform 0.15s",
        "&:hover": interactive ? { transform: "translateY(-6px)" } : undefined,
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          transformStyle: "preserve-3d",
          transition: "transform 0.6s",
          transform: revealed ? "rotateY(180deg)" : "rotateY(0deg)",
          transitionDelay: revealed ? `${delay}ms` : "0ms",
        }}
      >
        {/* Back (face-down) */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            borderRadius: 2,
            border: "2px solid #7C4DFF",
            background: "linear-gradient(135deg, #7C4DFF 0%, #5E35B1 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography
            variant={revealed ? "h4" : "h6"}
            color="white"
            sx={{ fontSize: { xs: 20, sm: 24 } }}
          >
            🍋
          </Typography>
        </Box>
        {/* Front (face-up) */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            borderRadius: 2,
            border: selected
              ? "3px solid #B388FF"
              : "2px solid rgba(255,255,255,0.2)",
            background: selected ? "#2A1B4A" : "#1E1E1E",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: selected ? "0 0 12px rgba(124,77,255,0.5)" : "none",
          }}
        >
          <Typography
            variant="h4"
            color={selected ? "primary" : "text.primary"}
            sx={{ fontSize: { xs: 22, sm: 34 } }}
          >
            {formatVote(value)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

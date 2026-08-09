import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import { useUnit } from "effector-react";
import { session } from "../session";
import type { ZestiState } from "../lib/types";

export default function RevealPanel() {
  const state = useUnit(session.$state) as ZestiState | null;
  if (!state?.results) return null;

  const { average, median } = state.results;

  return (
    <Card sx={{ borderColor: "#7C4DFF", borderWidth: 1 }}>
      <CardContent>
        <Typography variant="overline" color="primary">
          Results
        </Typography>
        <Stack direction="row" spacing={4} sx={{ mt: 1 }}>
          <Box>
            <Typography variant="h3" color="primary">
              {average === null ? "—" : average.toFixed(1)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Average
            </Typography>
          </Box>
          <Box>
            <Typography variant="h3" color="secondary">
              {median === null ? "—" : median.toFixed(1)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Median
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

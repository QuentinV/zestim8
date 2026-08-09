import type { SuiteId, VoteValue } from "./types";

export interface Suite {
  id: SuiteId;
  label: string;
  cards: VoteValue[];
}

export const SUITES: Record<SuiteId, Suite> = {
  fibonacci: {
    id: "fibonacci",
    label: "Fibonacci",
    cards: [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, "∞", "?"],
  },
  standard: {
    id: "standard",
    label: "Standard",
    cards: [0, 0.5, 1, 2, 3, 5, 8, 13, 20, 40, 100, "∞", "?"],
  },
  tshirt: {
    id: "tshirt",
    label: "T-Shirt",
    cards: ["XS", "S", "M", "L", "XL", "XXL", "?"],
  },
  time: {
    id: "time",
    label: "Time",
    cards: ["15m", "30m", "1h", "2h", "4h", "1d", "3d", "1w", "?"],
  },
};

export function getSuite(id: SuiteId): Suite {
  return SUITES[id];
}

export function formatVote(value: VoteValue): string {
  return String(value);
}

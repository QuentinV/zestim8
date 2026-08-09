import type { VoteValue } from "./types";

/** Numeric votes only (excludes '∞', '?', t-shirt sizes, time strings). */
export function numericVotes(votes: VoteValue[]): number[] {
  return votes.filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
}

/** Average of numeric votes. Returns null when there are no numeric votes. */
export function average(votes: VoteValue[]): number | null {
  const nums = numericVotes(votes);
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/** Median of numeric votes. Returns null when there are no numeric votes. */
export function median(votes: VoteValue[]): number | null {
  const nums = numericVotes(votes).sort((a, b) => a - b);
  if (nums.length === 0) return null;
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
}

/** Compute both stats at once. */
export function computeStats(votes: VoteValue[]): {
  average: number | null;
  median: number | null;
} {
  return { average: average(votes), median: median(votes) };
}

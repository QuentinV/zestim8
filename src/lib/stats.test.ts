import { describe, expect, it } from "vitest";
import { average, computeStats, median, numericVotes } from "./stats";

describe("numericVotes", () => {
  it("filters out non-numeric votes", () => {
    expect(numericVotes([1, 2, "∞", "?", "S", 3])).toEqual([1, 2, 3]);
  });
});

describe("average", () => {
  it("computes the average of numeric votes", () => {
    expect(average([1, 2, 3, 4])).toBe(2.5);
  });

  it("returns null when there are no numeric votes", () => {
    expect(average(["S", "M", "?"])).toBeNull();
  });

  it("returns null for an empty array", () => {
    expect(average([])).toBeNull();
  });
});

describe("median", () => {
  it("computes the median for an odd count", () => {
    expect(median([3, 1, 2])).toBe(2);
  });

  it("computes the median for an even count", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });

  it("returns null when there are no numeric votes", () => {
    expect(median(["XS", "XL"])).toBeNull();
  });
});

describe("computeStats", () => {
  it("returns both average and median", () => {
    expect(computeStats([1, 2, 3, 4])).toEqual({
      average: 2.5,
      median: 2.5,
    });
  });
});

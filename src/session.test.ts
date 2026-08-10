import { describe, expect, it } from "vitest";
import { allDevelopersVoted } from "./session";
import type { ZestiState } from "./lib/types";

function makeState(overrides: Partial<ZestiState> = {}): ZestiState {
  return {
    id: "session-1",
    participants: {
      po1: { id: "po1", name: "PO", ready: true, role: "po" },
      dev1: { id: "dev1", name: "Dev1", ready: true, role: "dev" },
      dev2: { id: "dev2", name: "Dev2", ready: true, role: "dev" },
    },
    turns: [],
    status: "running",
    createdAt: 1,
    meta: {
      title: "Test",
      estimateType: "story-points",
      suite: "fibonacci",
      createdAt: 1,
    },
    tickets: [],
    activeTicketId: null,
    hostPeerId: "po1",
    kicked: [],
    ...overrides,
  };
}

describe("allDevelopersVoted", () => {
  it("is false when there is no turn", () => {
    expect(allDevelopersVoted(makeState())).toBe(false);
  });

  it("is false when the turn is not in voting status", () => {
    const state = makeState({
      turns: [{ status: "idle", participants: {}, ticketId: "t1" }],
    });
    expect(allDevelopersVoted(state)).toBe(false);
  });

  it("is false when not all developers have voted", () => {
    const state = makeState({
      turns: [
        {
          status: "voting",
          participants: { dev1: 3 },
          ticketId: "t1",
        },
      ],
    });
    expect(allDevelopersVoted(state)).toBe(false);
  });

  it("is true when all developers have voted", () => {
    const state = makeState({
      turns: [
        {
          status: "voting",
          participants: { dev1: 3, dev2: 5 },
          ticketId: "t1",
        },
      ],
    });
    expect(allDevelopersVoted(state)).toBe(true);
  });

  it("excludes kicked developers from the requirement", () => {
    const state = makeState({
      kicked: ["dev2"],
      turns: [
        {
          status: "voting",
          participants: { dev1: 3 },
          ticketId: "t1",
        },
      ],
    });
    expect(allDevelopersVoted(state)).toBe(true);
  });

  it("is false when there are no active developers", () => {
    const state = makeState({
      participants: {
        po1: { id: "po1", name: "PO", ready: true, role: "po" },
      },
      turns: [{ status: "voting", participants: {}, ticketId: "t1" }],
    });
    expect(allDevelopersVoted(state)).toBe(false);
  });
});

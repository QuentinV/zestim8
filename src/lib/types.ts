import type { Turn, TurnSessionState } from "@quentinv/chorus";

/** The voting phase of a single round (turn). */
export type VoteStatus = "idle" | "voting" | "revealed";

/** A single vote value: story points (number), t-shirt size, or time estimate (string). */
export type VoteValue = number | string;

/** Estimate type for a session. */
export type EstimateType = "story-points" | "tshirt" | "time";

/** Card suite identifier. */
export type SuiteId = "fibonacci" | "standard" | "tshirt" | "time";

/** A planning ticket. */
export interface Ticket {
  id: string;
  title: string;
  notes?: string;
  /** Jira description fetched by the PO via the Vercel proxy. */
  description?: string;
}

/** A participant with a role. */
export interface ZestiParticipant {
  id: string;
  name: string;
  ready: boolean;
  role: "po" | "dev";
}

/** A single voting round, tied to a specific ticket. */
export interface ZestiTurn extends Turn<VoteStatus, VoteValue> {
  /** The ticket this round is voting on. */
  ticketId: string;
  /** Reveal results, computed once all devs have voted. Nullable when no numeric votes. */
  results?: { average: number | null; median: number | null };
}

/** The full ZestiM8 session state, extending the Chorus turn session state. */
export interface ZestiState extends TurnSessionState<VoteStatus, VoteValue> {
  /** The voting rounds, in order. */
  turns: ZestiTurn[];
  /** Participants with roles (PO / developer). */
  participants: Record<string, ZestiParticipant>;
  meta: {
    title: string;
    estimateType: EstimateType;
    suite: SuiteId;
    createdAt: number;
  };
  tickets: Ticket[];
  activeTicketId: string | null;
  /** The peer id of the PO (host). */
  hostPeerId: string;
  /** Peer ids that have been kicked. */
  kicked: string[];
}

import { createChorus, Participant, useSessionState } from "@quentinv/chorus";
import type {
  Ticket,
  VoteStatus,
  VoteValue,
  ZestiParticipant,
  ZestiState,
  ZestiTurn,
} from "./lib/types";
import { computeStats } from "./lib/stats";
import { $identity } from "./lib/identity";
import { sample } from "effector";

export const chorus = createChorus({
  debug: localStorage.getItem("zestim8-debug") === "1",
});

/** All developers (non-PO, non-kicked) in the current session. */
function activeDevelopers(state: ZestiState): ZestiParticipant[] {
  return Object.values(state.participants).filter(
    (p) => p.role === "dev" && !state.kicked.includes(p.id),
  );
}

/** True when every active developer has voted in the current turn. */
export function allDevelopersVoted(state: ZestiState): boolean {
  if (!state) return false;
  const turn = state.turns[state.turns.length - 1];
  if (!turn || turn.status !== "voting") return false;
  const devs = activeDevelopers(state);
  if (devs.length === 0) return false;
  return devs.every((dev) => turn.participants[dev.id] !== undefined);
}

export function useMostRecentTurnActiveTicket() {
  const state = useSessionState();
  return [...(state?.turns ?? [])]
    .reverse()
    .find((t) => t.ticketId === state?.activeTicketId);
}

interface ZestiApi {
  joinSession: (
    state: ZestiState,
    payload: { participant: ZestiParticipant },
  ) => ZestiState | void;
  addTicket: (state: ZestiState, ticket: Ticket) => ZestiState | void;
  updateTicket: (
    state: ZestiState,
    payload: { id: string; patch: Partial<Ticket> },
  ) => ZestiState | void;
  removeTicket: (state: ZestiState, id: string) => ZestiState | void;
  reorderTickets: (
    state: ZestiState,
    payload: { from: number; to: number },
  ) => ZestiState | void;
  selectTicket: (state: ZestiState, id: string | null) => ZestiState | void;
  startRound: (state: ZestiState, ticketId: string) => ZestiState | void;
  submitVote: (
    state: ZestiState,
    payload: { participantId: string; vote: VoteValue },
  ) => ZestiState | void;
  kickUser: (state: ZestiState, participantId: string) => ZestiState | void;
  setResults: (
    state: ZestiState,
    results: { average: number | null; median: number | null },
  ) => ZestiState | void;
  [key: string]: (state: any, payload: any) => any;
}

export const session = chorus.createTurnSession<
  VoteStatus,
  VoteValue,
  ZestiApi
>({
  name: "zestim8",
  defaultValue: null,
  participantStorageKey: "zestim8-participant",
  autoJoinParticipant: false,
  getJoinUrl: (sessionId, peerId) =>
    `${location.origin}${location.pathname}#/${sessionId}/${peerId}`,
  api: {
    joinSession: (state, { participant }) => {
      if (!state || !participant) return state;
      if (state.participants[participant.id]) return state;
      return {
        ...state,
        participants: {
          ...state.participants,
          [participant.id]: participant,
        },
      };
    },

    addTicket: (state, ticket) => {
      if (!state || !ticket) return state;
      return { ...state, tickets: [...state.tickets, ticket] };
    },

    updateTicket: (state, { id, patch }) => {
      if (!state) return state;
      const tickets = state.tickets.map((t) =>
        t.id === id ? { ...t, ...patch } : t,
      );
      return { ...state, tickets };
    },

    removeTicket: (state, id) => {
      if (!state) return state;
      const tickets = state.tickets.filter((t) => t.id !== id);
      const activeTicketId =
        state.activeTicketId === id ? null : state.activeTicketId;
      return { ...state, tickets, activeTicketId };
    },

    reorderTickets: (state, { from, to }) => {
      if (!state) return state;
      const tickets = [...state.tickets];
      if (from < 0 || from >= tickets.length || to < 0 || to >= tickets.length)
        return state;
      const [moved] = tickets.splice(from, 1);
      tickets.splice(to, 0, moved);
      return { ...state, tickets };
    },

    selectTicket: (state, id) => {
      if (!state) return state;
      if (state.activeTicketId === id) return state;
      return { ...state, activeTicketId: id };
    },

    startRound: (state, ticketId) => {
      if (!state) return state;
      const turn: ZestiTurn = {
        status: "voting",
        participants: {},
        ticketId,
      };
      return {
        ...state,
        activeTicketId: ticketId,
        turns: [...state.turns, turn],
      };
    },

    submitVote: (state, { participantId, vote }) => {
      if (!state) return state;
      const lastIndex = state.turns.length - 1;
      if (lastIndex < 0) return state;
      const turn = state.turns[lastIndex];
      if (turn.status !== "voting") return state;
      if (turn.participants[participantId] === vote) return state;
      const updatedTurn: ZestiTurn = {
        ...turn,
        participants: { ...turn.participants, [participantId]: vote },
      };
      return {
        ...state,
        turns: [...state.turns.slice(0, lastIndex), updatedTurn],
      };
    },

    kickUser: (state, participantId) => {
      if (!state) return state;
      if (state.kicked.includes(participantId)) return state;
      const participants = { ...state.participants };
      delete participants[participantId];
      const lastIndex = state.turns.length - 1;
      let turns = state.turns;
      if (lastIndex >= 0) {
        const turn = state.turns[lastIndex];
        const turnParticipants = { ...turn.participants };
        delete turnParticipants[participantId];
        turns = [
          ...state.turns.slice(0, lastIndex),
          { ...turn, participants: turnParticipants },
        ];
      }
      return {
        ...state,
        participants,
        kicked: [...state.kicked, participantId],
        turns,
      };
    },

    setResults: (state, results) => {
      if (!state) return state;
      const lastIndex = state.turns.length - 1;
      if (lastIndex < 0) return state;
      const turn = state.turns[lastIndex];
      if (
        turn.results?.average === results.average &&
        turn.results?.median === results.median
      )
        return state;
      const updatedTurn: ZestiTurn = { ...turn, results };
      return {
        ...state,
        turns: [...state.turns.slice(0, lastIndex), updatedTurn],
      };
    },
  },
});

sample({
  clock: session.$state,
  source: $identity,
  filter: (ident, state) =>
    state !== null && ident !== null && !state.participants[ident.id],
  fn: (participant) => participant as unknown as Participant,
  target: session.events.joinParticipant,
});

// Auto-reveal: when all developers have voted, advance the turn to 'revealed'
// and compute the stats. Runs on every peer over the shared state.
session.workflows({
  transitions: [
    {
      from: "voting",
      filter: (ctx) => allDevelopersVoted(ctx.state as ZestiState),
      next: "revealed",
      logic: (ctx) => {
        const state = ctx.state as ZestiState;
        const turn = state.turns[state.turns.length - 1];
        const votes = Object.values(turn.participants);
        const stats = computeStats(votes);
        session.events.setResults(stats);
      },
    },
  ],
});

export type ZestiSessionApi = typeof session;

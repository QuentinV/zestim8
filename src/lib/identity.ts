import { createEvent, createStore } from "effector";

export type Role = "po" | "dev";

export interface Identity {
  id: string;
  name: string;
  role: Role;
}

const STORAGE_KEY = "zestim8-identity";

function load(): Identity | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Identity) : null;
  } catch {
    return null;
  }
}

export const $identity = createStore<Identity | null>(load());

export const setIdentity = createEvent<Identity>();

$identity.on(setIdentity, (_, identity) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
  } catch {
    // ignore storage errors
  }
  return identity;
});

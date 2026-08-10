import { createEffect, createEvent, createStore } from "effector";

const HOST_STORAGE_KEY = "zestim8-jira-host";
const TOKEN_STORAGE_KEY = "zestim8-jira-token";

/**
 * The deployed Vercel proxy URL. Update this after running
 * `vercel deploy --prod` from the `jira-proxy/` subfolder.
 */
export const JIRA_PROXY_URL = "https://zestim8-jira-proxy.vercel.app";

export interface JiraSettings {
  host: string;
  token: string;
}

function load(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export const $jiraHost = createStore<string>(load(HOST_STORAGE_KEY));
export const $jiraToken = createStore<string>(load(TOKEN_STORAGE_KEY));

export const setJiraHost = createEvent<string>();
export const setJiraToken = createEvent<string>();

$jiraHost.on(setJiraHost, (_, host) => {
  try {
    localStorage.setItem(HOST_STORAGE_KEY, host);
  } catch {
    // ignore storage errors
  }
  return host;
});

$jiraToken.on(setJiraToken, (_, token) => {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
  return token;
});

/** Minimal shape of the Jira REST v2 issue response we care about. */
export interface JiraIssueResponse {
  key: string;
  fields?: {
    summary?: string;
    description?: unknown;
  };
}

export const jiraConfigured = (host: string, token: string) =>
  host.trim().length > 0 && token.trim().length > 0;

interface FetchJiraTicketArgs {
  host: string;
  token: string;
  issueKey: string;
}

export const fetchJiraTicketFx = createEffect(
  async ({ host, token, issueKey }: FetchJiraTicketArgs) => {
    const url = new URL(`${JIRA_PROXY_URL}/api/jira`);
    url.searchParams.set("host", host.trim());
    url.searchParams.set("issueKey", issueKey.trim());

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token.trim()}`,
      },
    });

    if (!res.ok) {
      throw new Error(`Jira request failed (${res.status})`);
    }

    return (await res.json()) as JiraIssueResponse;
  },
);

/**
 * Extract plain text from a Jira Atlassian Document Format (ADF) description.
 * Falls back to the raw string (legacy Jira) when the structure isn't ADF.
 */
export function extractJiraDescription(description: unknown): string {
  if (typeof description === "string") return description;
  if (!description || typeof description !== "object") return "";

  const root = description as {
    type?: string;
    content?: unknown[];
    text?: string;
  };

  if (root.type === "doc" && Array.isArray(root.content)) {
    return root.content.map(nodeToPlainText).filter(Boolean).join("\n\n");
  }

  if (typeof root.text === "string") return root.text;
  return "";
}

function nodeToPlainText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const n = node as {
    type?: string;
    content?: unknown[];
    text?: string;
  };

  if (typeof n.text === "string") return n.text;

  if (Array.isArray(n.content)) {
    const childText = n.content.map(nodeToPlainText).filter(Boolean).join("");

    switch (n.type) {
      case "paragraph":
      case "heading":
        return childText;
      case "bulletList":
      case "orderedList":
        return n.content.map(nodeToPlainText).filter(Boolean).join("\n");
      case "listItem":
        return `- ${childText}`;
      case "codeBlock":
        return `\`\`\`\n${childText}\n\`\`\``;
      case "blockquote":
        return `> ${childText}`;
      case "table":
        return n.content.map(nodeToPlainText).filter(Boolean).join("\n");
      case "tableRow":
        return n.content.map(nodeToPlainText).filter(Boolean).join(" | ");
      case "tableCell":
      case "tableHeader":
        return childText;
      case "mediaSingle":
      case "mediaGroup":
      case "inlineCard":
        return childText;
      default:
        return childText;
    }
  }

  return "";
}

/**
 * Encode/decode a join code combining sessionId and hostPeerId into a single
 * URL-safe base64 string. This is not encryption — it just packs the two IDs
 * into one copy-pasteable string.
 */

const SEPARATOR = ":";

function toBase64Url(input: string): string {
  // UUIDs are ASCII, so btoa is safe here.
  return btoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  return atob(padded);
}

export function encodeJoinCode(sessionId: string, peerId: string): string {
  return toBase64Url(`${sessionId}${SEPARATOR}${peerId}`);
}

export function decodeJoinCode(
  code: string,
): { sessionId: string; hostPeerId: string } | null {
  try {
    const decoded = fromBase64Url(code.trim());
    const sepIndex = decoded.indexOf(SEPARATOR);
    if (sepIndex <= 0 || sepIndex === decoded.length - 1) return null;
    const sessionId = decoded.slice(0, sepIndex);
    const hostPeerId = decoded.slice(sepIndex + 1);
    if (!sessionId || !hostPeerId) return null;
    return { sessionId, hostPeerId };
  } catch {
    return null;
  }
}

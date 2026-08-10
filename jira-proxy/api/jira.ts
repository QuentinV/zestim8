import type { VercelRequest, VercelResponse } from "@vercel/node";

const ALLOWED_ORIGINS = "*";

function setCorsHeaders(res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGINS);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const host = typeof req.query.host === "string" ? req.query.host : "";
  const issueKey =
    typeof req.query.issueKey === "string" ? req.query.issueKey : "";
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "") || "";

  if (!host || !issueKey || !token) {
    res.status(400).json({
      error:
        "Missing required parameters: host, issueKey, and Authorization header",
    });
    return;
  }

  // Validate the host looks like an HTTPS URL to prevent SSRF-ish misuse.
  let baseUrl: URL;
  try {
    baseUrl = new URL(host);
    if (baseUrl.protocol !== "https:") {
      res.status(400).json({ error: "Host must be an https URL" });
      return;
    }
  } catch {
    res.status(400).json({ error: "Invalid host URL" });
    return;
  }

  const jiraUrl = new URL(
    `/rest/api/2/issue/${encodeURIComponent(issueKey)}`,
    baseUrl,
  );

  try {
    const upstream = await fetch(jiraUrl.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    const body = await upstream.text();

    res.status(upstream.status);
    res.setHeader("Content-Type", "application/json");
    res.send(body);
  } catch (err) {
    console.error("Jira proxy error:", err);
    res.status(502).json({ error: "Failed to reach Jira instance" });
  }
}

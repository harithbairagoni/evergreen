import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createSupabaseStore } from "../server/supabase.mjs";

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default async function handler(req, res) {
  const id = String(req.query?.id || "").trim();
  const host = req.headers["x-forwarded-host"] || req.headers.host || "evergreen-murex-sigma.vercel.app";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const origin = `${proto}://${host}`;
  const ogImage = `${origin}/og-image.png`;
  const pageUrl = `${origin}/t/${encodeURIComponent(id)}`;

  let title = "Evergreen · Leave a gift with a message.";
  let description = "Create your own Christmas tree and collect little wishes. It opens on December 25.";

  try {
    const store = createSupabaseStore(process.env);
    if (store && id) {
      const tree = await store.readTreeMetadata(id);
      if (tree?.name) {
        title = `${tree.name}'s tree`;
        description = `Leave ${tree.name} a gift with a message. It opens on December 25.`;
      }
    }
  } catch {
    // Fall back to default Evergreen OG metadata.
  }

  let html = "";
  try {
    html = readFileSync(resolve(process.cwd(), "dist/index.html"), "utf8");
  } catch {
    html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
  }

  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeImg = escapeHtml(ogImage);
  const safeUrl = escapeHtml(pageUrl);

  const meta = [
    `<title>${safeTitle} · Evergreen</title>`,
    `<meta name="description" content="${safeDesc}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Evergreen" />`,
    `<meta property="og:url" content="${safeUrl}" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:image" content="${safeImg}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeImg}" />`,
  ].join("\n    ");

  // Strip existing static OG / title / description tags to avoid duplicates
  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta[^>]+name="(?:description|twitter:[^"]+)"[^>]*>/gi, "")
    .replace(/<meta[^>]+property="og:[^"]+"[^>]*>/gi, "")
    .replace("</head>", `    ${meta}\n  </head>`);

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Vary", "Sec-Fetch-Dest");
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  return res.status(200).send(html);
}

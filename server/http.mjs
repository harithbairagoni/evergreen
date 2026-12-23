import { existsSync, statSync, createReadStream } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { InputError } from "./validation.mjs";

const media = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

const MAX_BODY_BYTES = 10 * 1024 * 1024; // Allow up to 4 compressed photos (~2 MB each)

function json(res, status, value) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...(status === 413 ? { Connection: "close" } : {}),
  });
  res.end(JSON.stringify(value));
}

async function body(req) {
  let size = 0;
  const parts = [];
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    size += part.length;
    if (size > MAX_BODY_BYTES) throw new InputError("Request is too large.", 413);
    parts.push(part);
  }
  try {
    const result = JSON.parse(Buffer.concat(parts).toString());
    if (!result || typeof result !== "object" || Array.isArray(result))
      throw new Error();
    return result;
  } catch {
    throw new InputError("Invalid request.");
  }
}

export function createRequestHandler(store, dist) {
  return async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const pathname = url.pathname;
      const ownerKey =
        req.headers["x-owner-key"] || url.searchParams.get("ownerKey") || "";

      if (pathname === "/api/trees" && req.method === "POST") {
        return json(res, 201, await store.createTree(await body(req)));
      }
      const photoRoute = pathname.match(
        /^\/api\/trees\/([\w-]+)\/photos\/([\w-]+)\/(\d+)$/,
      );
      if (photoRoute && req.method === "GET") {
        if (!store.readPhoto)
          return json(res, 404, { error: "Photo not found." });
        const [, treeId, giftId, idx] = photoRoute;
        const { bytes, mime } = await store.readPhoto(
          treeId,
          giftId,
          idx,
          ownerKey,
        );
        res.writeHead(200, {
          "Content-Type": mime,
          "Cache-Control": "private, max-age=300",
        });
        return res.end(bytes);
      }
      const route = pathname.match(/^\/api\/trees\/([\w-]+)(\/gifts)?$/);
      if (route) {
        const [, treeId, giftRoute] = route;
        if (!giftRoute && req.method === "GET") {
          const tree = await store.readTree(treeId, ownerKey);
          return tree
            ? json(res, 200, tree)
            : json(res, 404, { error: "This tree could not be found." });
        }
        if (!giftRoute && req.method === "PATCH") {
          const tree = await store.updateTree(treeId, ownerKey, await body(req));
          return json(res, 200, tree);
        }
        if (giftRoute && req.method === "POST")
          return json(res, 201, await store.addGift(treeId, await body(req)));
      }
      if (pathname.startsWith("/api/"))
        return json(res, 404, { error: "Page not found." });
      if (req.method !== "GET" && req.method !== "HEAD")
        return json(res, 405, { error: "Method not allowed." });
      let file = resolve(dist, "." + decodeURIComponent(pathname));
      if (file !== dist && !file.startsWith(dist + sep))
        return json(res, 404, { error: "Page not found." });
      if (!existsSync(file) || !statSync(file).isFile())
        file = resolve(dist, "index.html");
      if (!existsSync(file))
        return json(res, 503, {
          error: "Run npm run build first, or start Vite for development.",
        });
      res.writeHead(200, {
        "Content-Type": media[extname(file)] || "application/octet-stream",
        "Cache-Control": file.includes(`${sep}assets${sep}`)
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      });
      if (req.method === "HEAD") return res.end();
      createReadStream(file).pipe(res);
    } catch (error) {
      if (error instanceof InputError)
        return json(res, error.status, { error: error.message });
      console.error(error);
      json(res, 500, { error: "Something went wrong. Please try again." });
    }
  };
}

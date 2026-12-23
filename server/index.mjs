import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createStore } from "./store.mjs";
import { createRequestHandler } from "./http.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dbPath =
  process.env.EVERGREEN_DB || resolve(root, "data", "evergreen.sqlite");
if (dbPath !== ":memory:") mkdirSync(dirname(dbPath), { recursive: true });
const store = createStore(dbPath);
store.seedDemo();
const dist = resolve(root, "dist");
const server = createServer(createRequestHandler(store, dist));
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 4173);
server.listen(port, host, () =>
  console.log(`Evergreen is ready at http://${host}:${port}`),
);

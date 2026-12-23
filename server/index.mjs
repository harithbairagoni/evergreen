import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createStore } from "./store.mjs";
import { createSupabaseStore } from "./supabase.mjs";
import { createRequestHandler } from "./http.mjs";

const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
const dataFile = resolve(process.env.DATA_FILE || "data/evergreen.sqlite");

const supabase = createSupabaseStore(process.env);
let store;
if (supabase) {
  store = supabase;
  console.log("Using Supabase backend.");
} else {
  mkdirSync(dirname(dataFile), { recursive: true });
  store = createStore(dataFile);
  store.seedDemo();
}

const server = createServer(createRequestHandler(store, resolve("dist")));
server.listen(port, host, () =>
  console.log(`Evergreen running at http://${host}:${port}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    server.close(() => {
      store.close();
      process.exit(0);
    });
  });

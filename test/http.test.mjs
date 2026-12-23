import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { createStore } from "../server/store.mjs";
import { createRequestHandler } from "../server/http.mjs";

// Exercise the same HTTP handler as the production service without opening a socket.
async function call(handler, method, url, body, headers = {}) {
  const request = Readable.from(
    body === undefined ? [] : [Buffer.from(JSON.stringify(body))],
  );
  Object.assign(request, { method, url, headers });
  let status, response;
  await handler(request, {
    writeHead(code) {
      status = code;
    },
    end(text) {
      response = JSON.parse(text);
    },
  });
  return { status, response };
}

test("API creates trees, accepts gifts, and enforces owner-only Christmas reveal", async () => {
  let now = Date.UTC(2026, 11, 23);
  const store = createStore(":memory:", () => now);
  try {
    const handler = createRequestHandler(store, "dist");
    const creation = await call(handler, "POST", "/api/trees", {
      name: "Mira",
      theme: "frost",
    });
    assert.equal(creation.status, 201);
    const { tree, ownerKey } = creation.response;
    const path = `/api/trees/${tree.id}`;
    assert.equal(
      (
        await call(handler, "POST", path + "/gifts", {
          message: "x".repeat(9000),
        })
      ).status,
      413,
    );
    const gift = {
      name: "Alex",
      message: "Have a lovely Christmas",
      shape: "round",
      color: "cream",
      ribbon: "gold",
      pattern: "stars",
    };
    const sent = await call(handler, "POST", `${path}/gifts`, gift);
    assert.equal(sent.status, 201);
    assert.equal(sent.response.message, undefined);
    const publicRead = await call(handler, "GET", path);
    assert.equal(publicRead.response.gifts.length, 1);
    assert.equal(publicRead.response.gifts[0].name, undefined);
    assert.equal(
      (await call(handler, "GET", path, undefined, { "x-owner-key": ownerKey }))
        .response.gifts[0].message,
      undefined,
    );
    now = Date.UTC(2026, 11, 25);
    assert.equal(
      (await call(handler, "GET", path)).response.gifts[0].message,
      undefined,
    );
    assert.equal(
      (await call(handler, "GET", path, undefined, { "x-owner-key": ownerKey }))
        .response.gifts[0].message,
      gift.message,
    );
    assert.equal(
      (await call(handler, "POST", `${path}/gifts`, gift)).status,
      409,
    );
    assert.equal(
      (await call(handler, "GET", "/api/trees/missing")).status,
      404,
    );
  } finally {
    store.close();
  }
});

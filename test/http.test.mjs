import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { createStore } from "../server/store.mjs";
import { createRequestHandler } from "../server/http.mjs";

const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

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
    end(payload) {
      response =
        typeof payload === "string" ? JSON.parse(payload) : payload;
    },
  });
  return { status, response };
}

test("API creates trees, accepts rich gifts, and enforces owner-only Christmas reveal", async () => {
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
      (await call(handler, "PATCH", path, { glaze: "plum" })).status,
      403,
    );
    const customized = await call(
      handler,
      "PATCH",
      path,
      {
        glaze: "plum",
        topper: "heart",
        lights: "colorful",
        ornaments: "vintage",
        floor: "skirt",
      },
      { "x-owner-key": ownerKey },
    );
    assert.equal(customized.status, 200);
    assert.equal(customized.response.glaze, "plum");
    assert.equal(customized.response.floor, "skirt");

    const gift = {
      name: "Alex",
      message: "Have a lovely Christmas",
      emojis: ["🎁", "❤️"],
      photos: [TINY_PNG],
      shape: "round",
      material: "metallic",
      color: "ivory",
      ribbon: "brass",
      pattern: "solid",
    };
    const sent = await call(handler, "POST", `${path}/gifts`, gift);
    assert.equal(sent.status, 201);
    assert.equal(sent.response.message, undefined);
    assert.equal(sent.response.photos, undefined);
    const photoUrl = `${path}/photos/${sent.response.id}/0`;
    assert.equal(
      (await call(handler, "GET", photoUrl, undefined, { "x-owner-key": ownerKey }))
        .status,
      403,
    );

    const publicRead = await call(handler, "GET", path);
    assert.equal(publicRead.response.gifts.length, 1);
    assert.equal(publicRead.response.gifts[0].name, undefined);

    now = Date.UTC(2026, 11, 25);
    assert.equal(
      (await call(handler, "GET", path)).response.gifts[0].message,
      undefined,
    );
    const opened = (
      await call(handler, "GET", path, undefined, { "x-owner-key": ownerKey })
    ).response.gifts[0];
    assert.equal(opened.message, gift.message);
    assert.deepEqual(opened.emojis, ["🎁", "❤️"]);
    assert.equal(opened.photos.length, 1);
    assert.equal(
      (await call(handler, "GET", `${photoUrl}?ownerKey=${ownerKey}`)).status,
      200,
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

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { sceneVisualKey, defaultTreeStyle } from "../src/scene-config.js";
import { createSupabaseStore } from "../server/supabase.mjs";

test("scene key ignores API refresh metadata but tracks visual changes", () => {
  const gift = { id: "one", shape: "cube", material: "glossy", color: "sealing", ribbon: "brass", pattern: "solid" };
  const base = { style: defaultTreeStyle, gifts: [gift] };
  assert.equal(sceneVisualKey(base), sceneVisualKey({
    style: { ...defaultTreeStyle },
    gifts: [{ ...gift, message: "private", photos: ["new signed URL"], createdAt: 123 }],
  }));
  assert.notEqual(sceneVisualKey(base), sceneVisualKey({ ...base, style: { ...base.style, lights: "colorful" } }));
  assert.notEqual(sceneVisualKey(base), sceneVisualKey({ ...base, gifts: [{ ...gift, color: "rose" }] }));
  assert.notEqual(sceneVisualKey(base), sceneVisualKey({ ...base, gifts: [gift, { ...gift, id: "two" }] }));
  const many = Array.from({ length: 36 }, (_, i) => ({ ...gift, id: String(i) }));
  assert.equal(sceneVisualKey({ ...base, gifts: many }), sceneVisualKey({ ...base, gifts: [...many, gift] }));
  assert.notEqual(sceneVisualKey({ look: gift }, true), sceneVisualKey({ look: { ...gift, shape: "round" } }, true));
});

test("share metadata uses one name-only request; public gifts stay sealed", async (t) => {
  const ownerKey = "sample-owner-key";
  const unlockAt = Date.UTC(2026, 11, 25);
  let now = unlockAt - 1000;
  const tree = {
    id: "demo", name: "Demo", theme: "classic", unlock_at: unlockAt,
    created_at: 1, owner_hash: createHash("sha256").update(ownerKey).digest("hex"),
  };
  const gift = {
    id: "g", shape: "cube", material: "glossy", color: "sealing", ribbon: "brass",
    pattern: "solid", created_at: 1, sender: "Alex", message: "Sealed wish", emojis: ["🎁"], photos: ["demo/g.jpg"],
  };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (input) => {
    const url = new URL(input);
    calls.push(url);
    if (url.pathname.includes("/storage/")) return Response.json({ signedURL: "/object/sign/demo/g.jpg" });
    const row = url.pathname.endsWith("/trees") ? tree : gift;
    const columns = url.searchParams.get("select");
    return Response.json([columns === "*" ? row : Object.fromEntries(columns.split(",").map(key => [key, row[key]]))]);
  });
  const store = createSupabaseStore({ SUPABASE_URL: "https://example.invalid", SUPABASE_SERVICE_ROLE_KEY: "test-only" }, () => now);
  assert.deepEqual(await store.readTreeMetadata("DEMO"), { name: "Demo" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].searchParams.get("select"), "name");
  calls.length = 0;
  const locked = await store.readTree("demo", ownerKey);
  assert.equal(locked.isOwner, true);
  assert.equal(locked.gifts[0].message, undefined);
  assert.equal(locked.gifts[0].photos, undefined);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].searchParams.get("select").includes("message"), false);
  now = unlockAt;
  calls.length = 0;
  const publicTree = await store.readTree("demo", "");
  assert.equal(publicTree.gifts[0].message, undefined);
  assert.equal(calls.length, 2);
  const owner = await store.readTree("demo", ownerKey);
  assert.equal(owner.gifts[0].message, "Sealed wish");
  assert.deepEqual(owner.gifts[0].photos, ["https://example.invalid/storage/v1/object/sign/demo/g.jpg"]);
});

test("document navigation bypasses the metadata function while preview requests retain it", () => {
  const { rewrites } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(rewrites[0].source, "/t/:id");
  assert.deepEqual(rewrites[0].has, [{ type: "header", key: "sec-fetch-dest", value: "document" }]);
  assert.equal(rewrites[0].destination, "/index.html");
  assert.equal(rewrites[1].destination, "/api/share?id=:id");
});

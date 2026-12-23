import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStore } from "../server/store.mjs";

const date = Date.UTC(2026, 11, 23);
// Tiny valid 1x1 PNG data URL
const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

const gift = {
  name: "Sam",
  message: "Merry Christmas!",
  emojis: ["🎄", "✨"],
  photos: [TINY_PNG],
  shape: "cube",
  material: "holographic",
  color: "sealing",
  ribbon: "brass",
  pattern: "solid",
};

test("shared gifts persist with codes, emojis, and sealed photos until Christmas", () => {
  const dir = mkdtempSync(join(tmpdir(), "evergreen-"));
  let now = date;
  let store = createStore(join(dir, "gifts.sqlite"), () => now);
  try {
    const { tree, ownerKey } = store.createTree({
      name: "Alex",
      theme: "classic",
    });
    assert.match(tree.id, /^[a-z2-9]{6}$/);
    assert.match(ownerKey, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    assert.equal(tree.unlockAt, Date.UTC(2026, 11, 25));

    // Normalized access code (lowercase, no hyphen) works
    const altKey = ownerKey.replace("-", "").toLowerCase();
    assert.equal(store.readTree(tree.id, altKey).isOwner, true);

    const deposited = store.addGift(tree.id, gift);
    assert.equal(deposited.message, undefined);
    assert.equal(deposited.emojis, undefined);
    assert.equal(deposited.photos, undefined);
    assert.equal(deposited.material, "holographic");

    const preUnlockOwner = store.readTree(tree.id, ownerKey).gifts[0];
    assert.equal(preUnlockOwner.message, undefined);
    assert.equal(preUnlockOwner.photos, undefined);
    assert.equal(store.readTree(tree.id, "invalid").isOwner, false);
    assert.throws(
      () => store.readPhoto(tree.id, deposited.id, 0, ownerKey),
      /unlock/,
    );

    store.close();
    store = createStore(join(dir, "gifts.sqlite"), () => now);
    assert.equal(store.readTree(tree.id).gifts.length, 1);

    now = Date.UTC(2026, 11, 25);
    assert.equal(store.readTree(tree.id).gifts[0].message, undefined);
    assert.throws(
      () => store.readPhoto(tree.id, deposited.id, 0, "wrong"),
      /owner/,
    );

    const opened = store.readTree(tree.id, ownerKey).gifts[0];
    assert.equal(opened.message, gift.message);
    assert.deepEqual(opened.emojis, ["🎄", "✨"]);
    assert.equal(opened.photos.length, 1);
    const photo = store.readPhoto(tree.id, deposited.id, 0, ownerKey);
    assert.equal(photo.mime, "image/png");
    assert.ok(photo.bytes.length > 0);

    assert.throws(() => store.addGift(tree.id, gift), /opened/);
  } finally {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("validates user input, tree customization, rich gifts, and next season", () => {
  const store = createStore(":memory:", () => Date.UTC(2026, 11, 26));
  try {
    assert.throws(
      () => store.createTree({ name: " ", theme: "classic" }),
      /name/,
    );
    assert.throws(
      () => store.createTree({ name: "Alex", theme: "bad" }),
      /theme/,
    );
    assert.throws(
      () => store.createTree({ name: "Alex", glaze: "neon" }),
      /glaze/,
    );
    assert.throws(
      () => store.createTree({ name: "Alex", topper: "crown" }),
      /topper/,
    );
    assert.throws(
      () => store.createTree({ name: "Alex", lights: "strobe" }),
      /lights/,
    );
    assert.throws(
      () => store.createTree({ name: "Alex", ornaments: "tinsel" }),
      /ornaments/,
    );
    assert.throws(
      () => store.createTree({ name: "Alex", floor: "marble" }),
      /floor/,
    );
    const { tree, ownerKey } = store.createTree({
      name: "Alex",
      glaze: "burgundy",
      topper: "moon",
      lights: "colorful",
      ornaments: "gingerbread",
      floor: "skirt",
    });
    assert.equal(tree.unlockAt, Date.UTC(2027, 11, 25));
    assert.equal(tree.glaze, "burgundy");
    assert.throws(
      () => store.updateTree(tree.id, "wrong-key", { glaze: "navy" }),
      /owner/,
    );
    const updated = store.updateTree(tree.id, ownerKey, {
      glaze: "navy",
      topper: "flower",
      lights: "none",
      ornaments: "candy",
      floor: "wood",
    });
    assert.equal(updated.glaze, "navy");
    assert.equal(updated.floor, "wood");
    assert.throws(
      () => store.addGift(tree.id, { ...gift, message: "x".repeat(401) }),
      /400/,
    );
    assert.throws(
      () => store.addGift(tree.id, { ...gift, color: "bad" }),
      /color/,
    );
    assert.throws(
      () => store.addGift(tree.id, { ...gift, material: "velvet" }),
      /material/,
    );
    assert.throws(
      () =>
        store.addGift(tree.id, {
          ...gift,
          photos: [TINY_PNG, TINY_PNG, TINY_PNG, TINY_PNG, TINY_PNG],
        }),
      /4 photos/,
    );
    assert.equal(store.readTree("missing"), null);
  } finally {
    store.close();
  }
});

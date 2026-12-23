import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStore } from "../server/store.mjs";

const date = Date.UTC(2026, 11, 23);
const gift = {
  name: "Sam",
  message: "Merry Christmas!",
  shape: "cube",
  color: "cranberry",
  ribbon: "gold",
  pattern: "stars",
};

test("shared gifts persist and reveal only to the owner after Christmas", () => {
  const dir = mkdtempSync(join(tmpdir(), "evergreen-"));
  let now = date;
  let store = createStore(join(dir, "gifts.sqlite"), () => now);
  try {
    const { tree, ownerKey } = store.createTree({
      name: "Alex",
      theme: "classic",
    });
    assert.ok(ownerKey.length >= 40);
    assert.equal(tree.unlockAt, Date.UTC(2026, 11, 25));
    const deposited = store.addGift(tree.id, gift);
    assert.equal(deposited.message, undefined);
    assert.equal(store.readTree(tree.id, ownerKey).gifts[0].message, undefined);
    assert.equal(store.readTree(tree.id, "invalid").isOwner, false);
    store.close();
    store = createStore(join(dir, "gifts.sqlite"), () => now);
    assert.equal(store.readTree(tree.id).gifts.length, 1);
    now = Date.UTC(2026, 11, 25);
    assert.equal(store.readTree(tree.id).gifts[0].message, undefined);
    assert.equal(
      store.readTree(tree.id, ownerKey).gifts[0].message,
      gift.message,
    );
    assert.throws(() => store.addGift(tree.id, gift), /opened/);
  } finally {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("validates user input and advances the Christmas season", () => {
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
    const { tree } = store.createTree({ name: "Alex", theme: "frost" });
    assert.equal(tree.unlockAt, Date.UTC(2027, 11, 25));
    assert.throws(
      () => store.addGift(tree.id, { ...gift, message: "x".repeat(401) }),
      /400/,
    );
    assert.throws(
      () => store.addGift(tree.id, { ...gift, color: "bad" }),
      /color/,
    );
    assert.equal(store.readTree("missing"), null);
  } finally {
    store.close();
  }
});

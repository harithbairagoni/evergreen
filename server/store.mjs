import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const themes = ["classic", "frost", "rose"];
export const shapes = ["cube", "tall", "flat", "round"];
export const colors = [
  "cranberry",
  "pine",
  "cream",
  "midnight",
  "blush",
  "gold",
];
export const ribbons = ["gold", "silver", "cream", "cranberry", "pine"];
export const patterns = ["solid", "stars", "stripes", "plaid"];
const id = () => randomBytes(9).toString("base64url");
const digest = (key) => createHash("sha256").update(key).digest("hex");

export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function required(value, label, max) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new InputError(`Enter a ${label} between 1 and ${max} characters.`);
  }
  return value.trim();
}
function option(value, allowed, label) {
  if (!allowed.includes(value))
    throw new InputError(`Choose a valid ${label}.`);
  return value;
}
function christmas(now) {
  const year = new Date(now).getUTCFullYear();
  const thisChristmas = Date.UTC(year, 11, 25);
  return now < thisChristmas ? thisChristmas : Date.UTC(year + 1, 11, 25);
}

export function createStore(filename, clock = Date.now) {
  const db = new DatabaseSync(filename);
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS trees (id TEXT PRIMARY KEY, name TEXT NOT NULL, theme TEXT NOT NULL, owner_hash TEXT NOT NULL, created_at INTEGER NOT NULL, unlock_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS gifts (id TEXT PRIMARY KEY, tree_id TEXT NOT NULL REFERENCES trees(id), sender TEXT NOT NULL, message TEXT NOT NULL, shape TEXT NOT NULL, color TEXT NOT NULL, ribbon TEXT NOT NULL, pattern TEXT NOT NULL, created_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS gift_tree ON gifts(tree_id, created_at);`);
  const treeById = db.prepare("SELECT * FROM trees WHERE id = ?");
  const listGifts = db.prepare(
    "SELECT * FROM gifts WHERE tree_id = ? ORDER BY created_at, rowid",
  );
  const insertTree = db.prepare("INSERT INTO trees VALUES (?, ?, ?, ?, ?, ?)");
  const insertGift = db.prepare(
    "INSERT INTO gifts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  function viewGift(row, reveal) {
    return {
      id: row.id,
      shape: row.shape,
      color: row.color,
      ribbon: row.ribbon,
      pattern: row.pattern,
      createdAt: row.created_at,
      ...(reveal ? { name: row.sender, message: row.message } : {}),
    };
  }
  function readTree(treeId, ownerKey) {
    const row = treeById.get(treeId);
    if (!row) return null;
    const isOwner =
      typeof ownerKey === "string" &&
      row.owner_hash.length === 64 &&
      timingSafeEqual(
        Buffer.from(row.owner_hash, "hex"),
        Buffer.from(digest(ownerKey), "hex"),
      );
    const serverNow = clock();
    const unlocked = serverNow >= row.unlock_at;
    return {
      id: row.id,
      name: row.name,
      theme: row.theme,
      createdAt: row.created_at,
      unlockAt: row.unlock_at,
      serverNow,
      isOwner,
      unlocked,
      gifts: listGifts.all(treeId).map((g) => viewGift(g, isOwner && unlocked)),
    };
  }
  function createTree(input) {
    const name = required(input.name, "name", 50);
    const theme = option(input.theme, themes, "tree theme");
    const treeId = id();
    const ownerKey = randomBytes(32).toString("base64url");
    const now = clock();
    insertTree.run(treeId, name, theme, digest(ownerKey), now, christmas(now));
    return { tree: readTree(treeId, ownerKey), ownerKey };
  }
  function addGift(treeId, input) {
    const tree = treeById.get(treeId);
    if (!tree) throw new InputError("This tree could not be found.", 404);
    const now = clock();
    if (now >= tree.unlock_at)
      throw new InputError("This tree has already opened.", 409);
    const sender = required(input.name, "name", 50);
    const message = required(input.message, "message", 400);
    const shape = option(input.shape, shapes, "shape");
    const color = option(input.color, colors, "color");
    const ribbon = option(input.ribbon, ribbons, "ribbon");
    const pattern = option(input.pattern, patterns, "pattern");
    const giftId = id();
    insertGift.run(
      giftId,
      treeId,
      sender,
      message,
      shape,
      color,
      ribbon,
      pattern,
      now,
    );
    return viewGift(
      { id: giftId, shape, color, ribbon, pattern, created_at: now },
      false,
    );
  }
  function seedDemo() {
    if (treeById.get("demo")) return;
    const now = clock();
    db.exec("BEGIN");
    try {
      insertTree.run("demo", "Evergreen", "classic", "", now, christmas(now));
      [
        ["cranberry", "gold", "stars", "cube"],
        ["cream", "pine", "stripes", "tall"],
        ["pine", "gold", "plaid", "flat"],
      ].forEach(([color, ribbon, pattern, shape], i) =>
        insertGift.run(
          `demo-${i}`,
          "demo",
          "Evergreen",
          "Wishing you a wonderful Christmas.",
          shape,
          color,
          ribbon,
          pattern,
          now + i,
        ),
      );
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  return { createTree, readTree, addGift, seedDemo, close: () => db.close() };
}

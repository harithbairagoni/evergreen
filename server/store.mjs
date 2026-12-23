import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  InputError,
  defaultTreeStyle,
  themeToGlaze,
  christmas,
  makeTreeCode,
  makeAccessCode,
  normalizeAccessCode,
  validateTreeCreateInput,
  validateTreeUpdateInput,
  validateGiftInput,
} from "./validation.mjs";

export {
  InputError,
  themes,
  glazes,
  toppers,
  lightModes,
  ornamentStyles,
  floorStyles,
  shapes,
  materials,
  colors,
  ribbons,
  patterns,
} from "./validation.mjs";

const digest = (key) => createHash("sha256").update(key).digest("hex");

function parseDataUrl(dataUrl) {
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new InputError("Photos must be JPEG, PNG, or WebP images.");
  const ext = m[1] === "image/png" ? "png" : m[1] === "image/webp" ? "webp" : "jpg";
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > 2 * 1024 * 1024)
    throw new InputError("Each photo must be under 2 MB after compression.");
  return { mime: m[1], ext, bytes };
}

export function createStore(filename, clock = Date.now) {
  const db = new DatabaseSync(filename);
  const photoDir =
    filename === ":memory:" ? null : join(dirname(filename), "photos");
  if (photoDir) mkdirSync(photoDir, { recursive: true });
  const memoryPhotos = new Map();

  db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS trees (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      theme TEXT NOT NULL,
      owner_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      unlock_at INTEGER NOT NULL,
      glaze TEXT NOT NULL DEFAULT 'sage',
      topper TEXT NOT NULL DEFAULT 'star',
      lights TEXT NOT NULL DEFAULT 'warm',
      ornaments TEXT NOT NULL DEFAULT 'ceramic',
      floor TEXT NOT NULL DEFAULT 'plaster'
    );
    CREATE TABLE IF NOT EXISTS gifts (
      id TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id),
      sender TEXT NOT NULL,
      message TEXT NOT NULL,
      shape TEXT NOT NULL,
      color TEXT NOT NULL,
      ribbon TEXT NOT NULL,
      pattern TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      material TEXT NOT NULL DEFAULT 'glossy',
      emojis TEXT NOT NULL DEFAULT '[]',
      photos TEXT NOT NULL DEFAULT '[]'
    );
    CREATE INDEX IF NOT EXISTS gift_tree ON gifts(tree_id, created_at);`);

  // Safe idempotent migrations for older SQLite databases.
  const treeCols = new Set(
    db.prepare("PRAGMA table_info(trees)").all().map((c) => c.name),
  );
  for (const [col, def] of [
    ["glaze", "TEXT NOT NULL DEFAULT 'sage'"],
    ["topper", "TEXT NOT NULL DEFAULT 'star'"],
    ["lights", "TEXT NOT NULL DEFAULT 'warm'"],
    ["ornaments", "TEXT NOT NULL DEFAULT 'ceramic'"],
    ["floor", "TEXT NOT NULL DEFAULT 'plaster'"],
  ]) {
    if (!treeCols.has(col))
      db.exec(`ALTER TABLE trees ADD COLUMN ${col} ${def}`);
  }
  const giftCols = new Set(
    db.prepare("PRAGMA table_info(gifts)").all().map((c) => c.name),
  );
  for (const [col, def] of [
    ["material", "TEXT NOT NULL DEFAULT 'glossy'"],
    ["emojis", "TEXT NOT NULL DEFAULT '[]'"],
    ["photos", "TEXT NOT NULL DEFAULT '[]'"],
  ]) {
    if (!giftCols.has(col))
      db.exec(`ALTER TABLE gifts ADD COLUMN ${col} ${def}`);
  }

  const treeById = db.prepare("SELECT * FROM trees WHERE id = ?");
  const listGifts = db.prepare(
    "SELECT * FROM gifts WHERE tree_id = ? ORDER BY created_at, rowid",
  );
  const insertTree = db.prepare(
    "INSERT INTO trees (id, name, theme, owner_hash, created_at, unlock_at, glaze, topper, lights, ornaments, floor) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const updateTreeStmt = db.prepare(
    "UPDATE trees SET name = ?, glaze = ?, topper = ?, lights = ?, ornaments = ?, floor = ? WHERE id = ?",
  );
  const insertGift = db.prepare(
    "INSERT INTO gifts (id, tree_id, sender, message, shape, color, ribbon, pattern, created_at, material, emojis, photos) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );

  function matchesOwner(row, ownerKey) {
    if (typeof ownerKey !== "string" || !ownerKey.trim() || row.owner_hash.length !== 64)
      return false;
    const stored = Buffer.from(row.owner_hash, "hex");
    const raw = Buffer.from(digest(ownerKey.trim()), "hex");
    const norm = Buffer.from(digest(normalizeAccessCode(ownerKey)), "hex");
    return timingSafeEqual(stored, raw) || timingSafeEqual(stored, norm);
  }

  function safeJsonArray(value) {
    if (Array.isArray(value)) return value;
    try {
      const parsed = JSON.parse(value || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function viewGift(row, treeId, reveal) {
    const base = {
      id: row.id,
      shape: row.shape,
      material: row.material || row.pattern || "glossy",
      color: row.color,
      ribbon: row.ribbon,
      pattern: row.pattern || "solid",
      createdAt: row.created_at,
    };
    if (!reveal) return base;
    const photoKeys = safeJsonArray(row.photos);
    return {
      ...base,
      name: row.sender,
      message: row.message,
      emojis: safeJsonArray(row.emojis),
      photos: photoKeys.map((_, idx) => `/api/trees/${treeId}/photos/${row.id}/${idx}`),
    };
  }

  function readTree(treeId, ownerKey) {
    const id = typeof treeId === "string" ? treeId.trim() : "";
    const row = treeById.get(id) || treeById.get(id.toLowerCase());
    if (!row) return null;
    const isOwner = matchesOwner(row, ownerKey);
    const serverNow = clock();
    const unlocked = serverNow >= row.unlock_at;
    return {
      id: row.id,
      name: row.name,
      theme: row.theme,
      glaze: row.glaze || themeToGlaze[row.theme] || defaultTreeStyle.glaze,
      topper: row.topper || defaultTreeStyle.topper,
      lights: row.lights || defaultTreeStyle.lights,
      ornaments: row.ornaments || defaultTreeStyle.ornaments,
      floor: row.floor || defaultTreeStyle.floor,
      createdAt: row.created_at,
      unlockAt: row.unlock_at,
      serverNow,
      isOwner,
      unlocked,
      gifts: listGifts
        .all(row.id)
        .map((g) => viewGift(g, row.id, isOwner && unlocked)),
    };
  }

  function createTree(input) {
    const valid = validateTreeCreateInput(input);
    let treeId = makeTreeCode();
    while (treeById.get(treeId)) treeId = makeTreeCode();
    const ownerKey = makeAccessCode();
    const now = clock();
    insertTree.run(
      treeId,
      valid.name,
      valid.theme,
      digest(normalizeAccessCode(ownerKey)),
      now,
      christmas(now),
      valid.glaze,
      valid.topper,
      valid.lights,
      valid.ornaments,
      valid.floor,
    );
    return { tree: readTree(treeId, ownerKey), ownerKey };
  }

  function updateTree(treeId, ownerKey, input) {
    const id = typeof treeId === "string" ? treeId.trim() : "";
    const row = treeById.get(id) || treeById.get(id.toLowerCase());
    if (!row) throw new InputError("This tree could not be found.", 404);
    if (!matchesOwner(row, ownerKey))
      throw new InputError("Only the tree owner can customize this tree.", 403);
    const valid = validateTreeUpdateInput(input, row);
    updateTreeStmt.run(
      valid.name,
      valid.glaze,
      valid.topper,
      valid.lights,
      valid.ornaments,
      valid.floor,
      row.id,
    );
    return readTree(row.id, ownerKey);
  }

  function addGift(treeId, input) {
    const id = typeof treeId === "string" ? treeId.trim() : "";
    const tree = treeById.get(id) || treeById.get(id.toLowerCase());
    if (!tree) throw new InputError("This tree could not be found.", 404);
    const now = clock();
    if (now >= tree.unlock_at)
      throw new InputError("This tree has already opened.", 409);
    const valid = validateGiftInput(input);
    const giftId = randomBytes(9).toString("base64url");
    const photoKeys = [];
    for (let i = 0; i < valid.photos.length; i++) {
      const { mime, ext, bytes } = parseDataUrl(valid.photos[i]);
      const key = `${tree.id}/${giftId}-${i}.${ext}`;
      if (photoDir) {
        const target = join(photoDir, key);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, bytes);
      } else {
        memoryPhotos.set(key, { bytes, mime });
      }
      photoKeys.push(key);
    }
    insertGift.run(
      giftId,
      tree.id,
      valid.sender,
      valid.message,
      valid.shape,
      valid.color,
      valid.ribbon,
      valid.pattern,
      now,
      valid.material,
      JSON.stringify(valid.emojis),
      JSON.stringify(photoKeys),
    );
    return viewGift(
      {
        id: giftId,
        shape: valid.shape,
        material: valid.material,
        color: valid.color,
        ribbon: valid.ribbon,
        pattern: valid.pattern,
        created_at: now,
      },
      tree.id,
      false,
    );
  }

  function readPhoto(treeId, giftId, index, ownerKey) {
    const id = typeof treeId === "string" ? treeId.trim() : "";
    const tree = treeById.get(id) || treeById.get(id.toLowerCase());
    if (!tree) throw new InputError("This tree could not be found.", 404);
    if (!matchesOwner(tree, ownerKey))
      throw new InputError("Only the tree owner can view gift photos.", 403);
    if (clock() < tree.unlock_at)
      throw new InputError("Gift photos unlock on Christmas.", 403);
    const gift = listGifts.all(tree.id).find((g) => g.id === giftId);
    if (!gift) throw new InputError("Photo not found.", 404);
    const photoKeys = safeJsonArray(gift.photos);
    const idx = Number(index);
    if (!Number.isInteger(idx) || idx < 0 || idx >= photoKeys.length)
      throw new InputError("Photo not found.", 404);
    const key = photoKeys[idx];
    const ext = key.split(".").pop();
    const mime =
      ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    if (photoDir) {
      const target = join(photoDir, key);
      if (!existsSync(target)) throw new InputError("Photo not found.", 404);
      return { bytes: readFileSync(target), mime };
    }
    const entry = memoryPhotos.get(key);
    if (!entry) throw new InputError("Photo not found.", 404);
    return entry;
  }

  function seedDemo() {
    if (treeById.get("demo")) return;
    const now = clock();
    db.exec("BEGIN");
    try {
      insertTree.run(
        "demo",
        "Evergreen",
        "classic",
        "",
        now,
        christmas(now),
        defaultTreeStyle.glaze,
        defaultTreeStyle.topper,
        defaultTreeStyle.lights,
        defaultTreeStyle.ornaments,
        defaultTreeStyle.floor,
      );
      [
        ["sealing", "brass", "glossy", "cube"],
        ["ivory", "forest", "stripes", "tall"],
        ["forest", "brass", "tartan", "flat"],
      ].forEach(([color, ribbon, material, shape], i) =>
        insertGift.run(
          `demo-${i}`,
          "demo",
          "Evergreen",
          "Wishing you a wonderful Christmas.",
          shape,
          color,
          ribbon,
          material === "tartan" ? "plaid" : "solid",
          now + i,
          material,
          "[]",
          "[]",
        ),
      );
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  return {
    createTree,
    readTree,
    updateTree,
    addGift,
    readPhoto,
    seedDemo,
    close: () => db.close(),
  };
}

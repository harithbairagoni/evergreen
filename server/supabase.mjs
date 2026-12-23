import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import {
  InputError,
  validateGiftInput,
  validateTreeCreateInput,
  validateTreeUpdateInput,
  normalizeAccessCode,
  makeTreeCode,
  makeAccessCode,
  christmas,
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

export function createSupabaseStore(env = process.env, clock = Date.now) {
  const url = (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || "";
  const bucket = env.SUPABASE_PHOTOS_BUCKET || "gift-photos";
  if (!url || !key) return null;

  const restHeaders = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };

  async function rest(path, options = {}) {
    const res = await fetch(`${url}/rest/v1/${path}`, {
      ...options,
      headers: { ...restHeaders, ...(options.headers || {}) },
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Supabase REST error ${res.status}: ${text}`);
    }
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function uploadPhoto(path, bytes, mime) {
    const res = await fetch(`${url}/storage/v1/object/${bucket}/${path}`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": mime,
        "x-upsert": "true",
      },
      body: bytes,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Supabase Storage upload failed (${res.status}): ${text}`);
    }
  }

  async function signPhoto(path) {
    const res = await fetch(`${url}/storage/v1/object/sign/${bucket}/${path}`, {
      method: "POST",
      headers: restHeaders,
      body: JSON.stringify({ expiresIn: 3600 }),
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body.signedURL ? `${url}/storage/v1${body.signedURL}` : null;
  }

  function matchesOwner(row, ownerKey) {
    if (typeof ownerKey !== "string" || !ownerKey.trim() || !row.owner_hash)
      return false;
    const raw = digest(ownerKey.trim());
    const norm = digest(normalizeAccessCode(ownerKey));
    const stored = Buffer.from(row.owner_hash, "hex");
    if (stored.length !== 32) return false;
    return (
      timingSafeEqual(stored, Buffer.from(raw, "hex")) ||
      timingSafeEqual(stored, Buffer.from(norm, "hex"))
    );
  }

  async function fetchTreeRow(treeId) {
    const rows = await rest(
      `trees?id=eq.${encodeURIComponent(treeId.toLowerCase())}&select=*&limit=1`,
    );
    return rows?.[0] || null;
  }

  async function readTreeMetadata(treeId) {
    const rows = await rest(
      `trees?id=eq.${encodeURIComponent(treeId.toLowerCase())}&select=name&limit=1`,
    );
    return rows?.[0] || null;
  }

  async function readTree(treeId, ownerKey) {
    const row = await fetchTreeRow(treeId);
    if (!row) return null;
    const isOwner = matchesOwner(row, ownerKey);
    const serverNow = clock();
    const unlocked = serverNow >= Number(row.unlock_at);
    const reveal = isOwner && unlocked;
    const visualFields = "id,shape,material,color,ribbon,pattern,created_at";
    const giftFields = reveal ? `${visualFields},sender,message,emojis,photos` : visualFields;
    const giftRows =
      (await rest(
        `gifts?tree_id=eq.${encodeURIComponent(row.id)}&order=created_at.asc&select=${giftFields}`,
      )) || [];
    const gifts = await Promise.all(
      giftRows.map(async (g) => {
        const base = {
          id: g.id,
          shape: g.shape,
          material: g.material || g.pattern || "glossy",
          color: g.color,
          ribbon: g.ribbon,
          pattern: g.pattern || "solid",
          createdAt: Number(g.created_at),
        };
        if (!reveal) return base;
        const photoPaths = Array.isArray(g.photos) ? g.photos : [];
        const photoUrls = (
          await Promise.all(photoPaths.map((p) => signPhoto(p)))
        ).filter(Boolean);
        return {
          ...base,
          name: g.sender,
          message: g.message,
          emojis: Array.isArray(g.emojis) ? g.emojis : [],
          photos: photoUrls,
        };
      }),
    );
    return {
      id: row.id,
      name: row.name,
      theme: row.theme,
      glaze: row.glaze || "sage",
      topper: row.topper || "star",
      lights: row.lights || "warm",
      ornaments: row.ornaments || "ceramic",
      floor: row.floor || "plaster",
      createdAt: Number(row.created_at),
      unlockAt: Number(row.unlock_at),
      serverNow,
      isOwner,
      unlocked,
      gifts,
    };
  }

  async function createTree(input) {
    const valid = validateTreeCreateInput(input);
    const treeId = makeTreeCode();
    const ownerKey = makeAccessCode();
    const now = clock();
    await rest("trees", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        id: treeId,
        name: valid.name,
        theme: valid.theme,
        glaze: valid.glaze,
        topper: valid.topper,
        lights: valid.lights,
        ornaments: valid.ornaments,
        floor: valid.floor,
        owner_hash: digest(normalizeAccessCode(ownerKey)),
        created_at: now,
        unlock_at: christmas(now),
      }),
    });
    return { tree: await readTree(treeId, ownerKey), ownerKey };
  }

  async function updateTree(treeId, ownerKey, input) {
    const row = await fetchTreeRow(treeId);
    if (!row) throw new InputError("This tree could not be found.", 404);
    if (!matchesOwner(row, ownerKey))
      throw new InputError("Only the tree owner can customize this tree.", 403);
    const valid = validateTreeUpdateInput(input, row);
    await rest(`trees?id=eq.${encodeURIComponent(row.id)}`, {
      method: "PATCH",
      body: JSON.stringify(valid),
    });
    return readTree(row.id, ownerKey);
  }

  async function addGift(treeId, input) {
    const row = await fetchTreeRow(treeId);
    if (!row) throw new InputError("This tree could not be found.", 404);
    const now = clock();
    if (now >= Number(row.unlock_at))
      throw new InputError("This tree has already opened.", 409);
    const valid = validateGiftInput(input);
    const giftId = randomBytes(9).toString("base64url");
    const photoPaths = [];
    for (let i = 0; i < valid.photos.length; i++) {
      const { mime, ext, bytes } = parseDataUrl(valid.photos[i]);
      const storagePath = `${row.id}/${giftId}-${i}.${ext}`;
      await uploadPhoto(storagePath, bytes, mime);
      photoPaths.push(storagePath);
    }
    await rest("gifts", {
      method: "POST",
      body: JSON.stringify({
        id: giftId,
        tree_id: row.id,
        sender: valid.sender,
        message: valid.message,
        emojis: valid.emojis,
        photos: photoPaths,
        shape: valid.shape,
        material: valid.material,
        color: valid.color,
        ribbon: valid.ribbon,
        pattern: valid.pattern,
        created_at: now,
      }),
    });
    return {
      id: giftId,
      shape: valid.shape,
      material: valid.material,
      color: valid.color,
      ribbon: valid.ribbon,
      pattern: valid.pattern,
      createdAt: now,
    };
  }

  return { readTree, readTreeMetadata, createTree, updateTree, addGift, close: () => {} };
}

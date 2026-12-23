import { randomInt } from "node:crypto";

export const themes = ["classic", "frost", "rose"];
export const glazes = [
  "forest",
  "sage",
  "navy",
  "burgundy",
  "cream",
  "plum",
  "rose",
  "teal",
  "lavender",
  "emerald",
  "porcelain",
  "champagne",
  "sky",
  "charcoal",
  "silver",
];
export const toppers = ["star", "diamond", "heart", "moon", "flower"];
export const lightModes = ["warm", "colorful", "none"];
export const ornamentStyles = [
  "glass",
  "vintage",
  "ceramic",
  "candy",
  "gingerbread",
  "none",
];
export const floorStyles = ["plaster", "wood", "grass", "snow", "skirt"];
export const defaultTreeStyle = {
  glaze: "sage",
  topper: "star",
  lights: "warm",
  ornaments: "ceramic",
  floor: "plaster",
};
export const themeToGlaze = { classic: "sage", frost: "sky", rose: "rose" };

export const shapes = ["cube", "tall", "flat", "round"];
export const materials = [
  "matte",
  "glossy",
  "metallic",
  "holographic",
  "dots",
  "stripes",
  "tartan",
  "snowflakes",
];
export const colors = [
  // New 16 wrapping colors (matching reference palette)
  "crimson",
  "sealing",
  "terracotta",
  "rose",
  "ochre",
  "sage",
  "emerald",
  "forest",
  "teal",
  "sky",
  "navy",
  "lavender",
  "plum",
  "burgundy",
  "ivory",
  "charcoal",
  // Legacy aliases
  "cranberry",
  "pine",
  "cream",
  "midnight",
  "blush",
  "gold",
];
export const ribbons = [
  // New 7 ribbon colors
  "brass",
  "silver",
  "ivory",
  "rose",
  "cranberry",
  "forest",
  "charcoal",
  // Legacy aliases
  "gold",
  "cream",
  "pine",
];
export const patterns = [
  "solid",
  "stars",
  "stripes",
  "plaid",
  "dots",
  "tartan",
  "snowflakes",
];

const TREE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const ACCESS_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeTreeCode() {
  let out = "";
  for (let i = 0; i < 6; i++)
    out += TREE_ALPHABET[randomInt(TREE_ALPHABET.length)];
  return out;
}

export function makeAccessCode() {
  let out = "";
  for (let i = 0; i < 8; i++)
    out += ACCESS_ALPHABET[randomInt(ACCESS_ALPHABET.length)];
  return `${out.slice(0, 4)}-${out.slice(4)}`;
}

export function normalizeAccessCode(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[\s-]+/g, "").toUpperCase();
}

export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function required(value, label, max) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new InputError(`Enter a ${label} between 1 and ${max} characters.`);
  }
  return value.trim();
}

export function option(value, allowed, label) {
  if (!allowed.includes(value))
    throw new InputError(`Choose a valid ${label}.`);
  return value;
}

export function christmas(now) {
  const year = new Date(now).getUTCFullYear();
  const thisChristmas = Date.UTC(year, 11, 25);
  return now < thisChristmas ? thisChristmas : Date.UTC(year + 1, 11, 25);
}

export function validateTreeCreateInput(input) {
  const name = required(input.name, "name", 50);
  const theme =
    input.theme === undefined
      ? "classic"
      : option(input.theme, themes, "tree theme");
  const glaze =
    input.glaze === undefined
      ? themeToGlaze[theme] || defaultTreeStyle.glaze
      : option(input.glaze, glazes, "glaze color");
  const topper =
    input.topper === undefined
      ? defaultTreeStyle.topper
      : option(input.topper, toppers, "topper");
  const lights =
    input.lights === undefined
      ? defaultTreeStyle.lights
      : option(input.lights, lightModes, "lights style");
  const ornaments =
    input.ornaments === undefined
      ? defaultTreeStyle.ornaments
      : option(input.ornaments, ornamentStyles, "ornaments style");
  const floor =
    input.floor === undefined
      ? defaultTreeStyle.floor
      : option(input.floor, floorStyles, "floor style");
  return { name, theme, glaze, topper, lights, ornaments, floor };
}

export function validateTreeUpdateInput(input, row) {
  const name =
    input.name === undefined ? row.name : required(input.name, "name", 50);
  const glaze =
    input.glaze === undefined
      ? row.glaze
      : option(input.glaze, glazes, "glaze color");
  const topper =
    input.topper === undefined
      ? row.topper
      : option(input.topper, toppers, "topper");
  const lights =
    input.lights === undefined
      ? row.lights
      : option(input.lights, lightModes, "lights style");
  const ornaments =
    input.ornaments === undefined
      ? row.ornaments
      : option(input.ornaments, ornamentStyles, "ornaments style");
  const floor =
    input.floor === undefined
      ? row.floor
      : option(input.floor, floorStyles, "floor style");
  return { name, glaze, topper, lights, ornaments, floor };
}

export function validateGiftInput(input) {
  const sender = required(input.name, "name", 50);
  const message = required(input.message, "message", 400);
  const shape = option(input.shape, shapes, "shape");
  const color = option(input.color, colors, "color");
  const ribbon = option(input.ribbon, ribbons, "ribbon");
  const pattern =
    input.pattern === undefined
      ? "solid"
      : option(input.pattern, patterns, "pattern");
  const material =
    input.material === undefined
      ? pattern === "stripes"
        ? "stripes"
        : pattern === "plaid" || pattern === "tartan"
          ? "tartan"
          : pattern === "dots"
            ? "dots"
            : pattern === "snowflakes"
              ? "snowflakes"
              : "glossy"
      : option(input.material, materials, "material");

  let emojis = [];
  if (input.emojis !== undefined) {
    if (!Array.isArray(input.emojis) || input.emojis.length > 12)
      throw new InputError("Choose up to 12 emoji stickers.");
    emojis = input.emojis.map((e) => {
      if (typeof e !== "string" || !e.trim() || e.length > 16)
        throw new InputError("Invalid emoji sticker.");
      return e.trim();
    });
  }

  let photos = [];
  if (input.photos !== undefined) {
    if (!Array.isArray(input.photos) || input.photos.length > 4)
      throw new InputError("Attach up to 4 photos per gift.");
    photos = input.photos.map((p) => {
      if (
        typeof p !== "string" ||
        !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p)
      ) {
        throw new InputError("Photos must be valid JPEG, PNG, or WebP images.");
      }
      return p;
    });
  }

  return { sender, message, emojis, photos, shape, material, color, ribbon, pattern };
}

export const giftColors = {
  crimson: "#a8242e",
  sealing: "#8c3026",
  terracotta: "#b36748",
  rose: "#b9868d",
  ochre: "#b99a44",
  sage: "#849888",
  emerald: "#3b7556",
  forest: "#233c33",
  teal: "#427780",
  sky: "#8eb0ca",
  navy: "#263858",
  lavender: "#958ec0",
  plum: "#553b61",
  burgundy: "#562535",
  ivory: "#e9e3d5",
  charcoal: "#242423",
};
export const giftColorLabels = {
  crimson: "Crimson",
  sealing: "Sealing red",
  terracotta: "Terracotta",
  rose: "Dusty rose",
  ochre: "Ochre gold",
  sage: "Sage",
  emerald: "Emerald",
  forest: "Forest",
  teal: "Teal",
  sky: "Sky blue",
  navy: "Navy",
  lavender: "Lavender",
  plum: "Plum",
  burgundy: "Burgundy",
  ivory: "Ivory",
  charcoal: "Charcoal",
  // Legacy aliases
  cranberry: "Cranberry",
  pine: "Pine",
  cream: "Cream",
  midnight: "Midnight",
  blush: "Blush",
  gold: "Gold",
};
export const giftColorHex = {
  ...giftColors,
  cranberry: "#a53240",
  pine: "#28634e",
  cream: "#eadfcb",
  midnight: "#29436b",
  blush: "#c88386",
  gold: "#c8a35c",
};
export const ribbonColors = {
  brass: "#c6ab73",
  silver: "#c2c7cc",
  ivory: "#efeae0",
  rose: "#c49ca1",
  cranberry: "#8b312d",
  forest: "#314d40",
  charcoal: "#242525",
};
export const ribbonColorLabels = {
  brass: "Brass",
  silver: "Silver",
  ivory: "Ivory",
  rose: "Rose",
  cranberry: "Red",
  forest: "Forest",
  charcoal: "Charcoal",
  gold: "Gold",
  cream: "Cream",
  pine: "Pine",
};
export const ribbonColorHex = {
  ...ribbonColors,
  gold: "#c6ab73",
  cream: "#efeae0",
  pine: "#314d40",
};
export const giftMaterials = {
  matte: { label: "Matte", sub: "velvety" },
  glossy: { label: "Glossy", sub: "coated" },
  metallic: { label: "Metallic", sub: "mirror" },
  holographic: { label: "Holographic", sub: "iridescent" },
  dots: { label: "Polka dots", sub: "classic" },
  stripes: { label: "Stripes", sub: "candy cane" },
  tartan: { label: "Tartan", sub: "plaid" },
  snowflakes: { label: "Snowflakes", sub: "wintry" },
};
export const glazeColors = {
  forest: { label: "Forest", hex: "#213a31", dark: "#172b24" },
  sage: { label: "Sage", hex: "#6a8376", dark: "#4c6358" },
  navy: { label: "Navy", hex: "#23304f", dark: "#162038" },
  burgundy: { label: "Burgundy", hex: "#692c28", dark: "#4b1d1a" },
  cream: { label: "Cream", hex: "#ddd7c9", dark: "#bdb5a3" },
  plum: { label: "Plum", hex: "#4d3556", dark: "#35223d" },
  rose: { label: "Dusty rose", hex: "#b8828d", dark: "#8e5f69" },
  teal: { label: "Teal", hex: "#437982", dark: "#2d575e" },
  lavender: { label: "Lavender", hex: "#918ab9", dark: "#6c6592" },
  emerald: { label: "Emerald", hex: "#2f6b4d", dark: "#1f4d36" },
  porcelain: { label: "Porcelain", hex: "#f2f2ef", dark: "#d6d5cf" },
  champagne: { label: "Champagne", hex: "#b59d6c", dark: "#8c764b" },
  sky: { label: "Sky blue", hex: "#97b2c7", dark: "#6f8da4" },
  charcoal: { label: "Charcoal", hex: "#262625", dark: "#141413" },
  silver: { label: "Silver", hex: "#a2a8b0", dark: "#7d838b" },
};
export const topperLabels = {
  star: "Star",
  diamond: "Diamond",
  heart: "Heart",
  moon: "Moon",
  flower: "Flower",
};
export const lightLabels = {
  warm: "Warm",
  colorful: "Colorful",
  none: "No lights",
};
export const ornamentLabels = {
  glass: "Glass",
  vintage: "Vintage",
  ceramic: "Ceramic",
  candy: "Candy canes",
  gingerbread: "Gingerbread",
  none: "No ornaments",
};
export const floorLabels = {
  plaster: "Plaster",
  wood: "Wood",
  grass: "Grass",
  snow: "Snow",
  skirt: "Tree skirt",
};
export const defaultTreeStyle = {
  glaze: "sage",
  topper: "star",
  lights: "warm",
  ornaments: "ceramic",
  floor: "plaster",
};
export const themeColors = {
  classic: ["#185141", "#42735a", "#d4a95e", "#b63f45", "#e9d7ab"],
  frost: ["#355d68", "#7397a0", "#c2dce5", "#4c7ca8", "#eef9ff"],
  rose: ["#59424c", "#967580", "#ecc9a0", "#b95f70", "#f8dce0"],
};
export const themeToGlaze = { classic: "sage", frost: "sky", rose: "rose" };

// Only fields used by the renderer belong in this key. API polling, owner
// access, countdowns, messages and refreshed photo URLs must not rebuild 3D.
export function sceneVisualKey({ style, gifts, look }, preview = false) {
  const shape = (gift = {}) => [gift.shape, gift.material, gift.color, gift.ribbon, gift.pattern];
  if (preview === true || preview === "gift") return JSON.stringify(shape(look));
  const tree = style || {};
  return JSON.stringify([
    tree.glaze, tree.topper, tree.lights, tree.ornaments, tree.floor, tree.theme,
    (gifts || []).slice(0, 36).map(gift => [gift.id, ...shape(gift)]),
  ]);
}

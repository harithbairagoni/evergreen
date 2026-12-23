import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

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
const giftColorHex = {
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
const ribbonColorHex = {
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
const themeToGlaze = { classic: "sage", frost: "sky", rose: "rose" };

const sizes = {
  cube: [0.57, 0.56, 0.57],
  tall: [0.42, 0.8, 0.42],
  flat: [0.82, 0.32, 0.57],
  round: [0.65, 0.36, 0.65],
};
const material = (color, properties = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.52, ...properties });

function mesh(geometry, mat, position, parent) {
  const object = new THREE.Mesh(geometry, mat);
  if (position) object.position.set(...position);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function seeded(text) {
  let value = 2166136261;
  for (const character of text)
    value = Math.imul(value ^ character.charCodeAt(0), 16777619);
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function canvasTexture(draw, size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function paperTexture(color, materialOrPattern) {
  return canvasTexture((ctx, s) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, s, s);
    if (materialOrPattern === "stripes") {
      ctx.strokeStyle = "#fff8ece0";
      ctx.lineWidth = 14;
      for (let x = -s; x < s * 2; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + s, s);
        ctx.stroke();
      }
    } else if (materialOrPattern === "dots") {
      ctx.fillStyle = "#ffffffcc";
      for (let y = 18; y < s; y += 38) {
        const offset = (Math.floor(y / 38) % 2) * 19;
        for (let x = 14; x < s; x += 38) {
          ctx.beginPath();
          ctx.arc((x + offset) % s, y, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (materialOrPattern === "plaid" || materialOrPattern === "tartan") {
      for (let x = 0; x < s; x += 64) {
        ctx.fillStyle = "#f6d78c48";
        ctx.fillRect(x, 0, 14, s);
        ctx.fillRect(0, x, s, 14);
        ctx.fillStyle = "#17282040";
        ctx.fillRect(x + 20, 0, 6, s);
        ctx.fillRect(0, x + 20, s, 6);
        ctx.fillStyle = "#b82e352a";
        ctx.fillRect(x + 38, 0, 4, s);
        ctx.fillRect(0, x + 38, s, 4);
      }
    } else if (materialOrPattern === "snowflakes") {
      ctx.strokeStyle = "#ffffffcc";
      ctx.lineWidth = 2.2;
      for (let y = 26; y < s; y += 54) {
        const offset = (Math.floor(y / 54) % 2) * 26;
        for (let x = 24; x < s; x += 54) {
          const cx = (x + offset) % s;
          for (let a = 0; a < 3; a++) {
            const ang = (a * Math.PI) / 3;
            const dx = Math.cos(ang) * 9;
            const dy = Math.sin(ang) * 9;
            ctx.beginPath();
            ctx.moveTo(cx - dx, y - dy);
            ctx.lineTo(cx + dx, y + dy);
            ctx.stroke();
          }
        }
      }
    } else if (materialOrPattern === "stars") {
      ctx.fillStyle = "#f7d390";
      for (let y = 16; y < s; y += 43)
        for (let x = 16; x < s; x += 43) {
          const xx = x + (Math.floor(y / 43) % 2) * 11;
          ctx.beginPath();
          ctx.moveTo(xx, y - 6);
          ctx.lineTo(xx + 2, y - 2);
          ctx.lineTo(xx + 6, y);
          ctx.lineTo(xx + 2, y + 2);
          ctx.lineTo(xx, y + 6);
          ctx.lineTo(xx - 2, y + 2);
          ctx.lineTo(xx - 6, y);
          ctx.lineTo(xx - 2, y - 2);
          ctx.closePath();
          ctx.fill();
        }
    }
    const random = seeded(color);
    ctx.fillStyle = "#ffffff0e";
    for (let i = 0; i < 1400; i++)
      ctx.fillRect(random() * s, random() * s, 1, 1);
  }, 256);
}

export function makeGift(look) {
  const group = new THREE.Group();
  const [w, h, d] = sizes[look.shape] || sizes.cube;
  const finish = look.material || look.pattern || "glossy";
  const baseHex = giftColorHex[look.color] || giftColors.sealing;
  const mapTex = paperTexture(baseHex, finish);
  const paperProps =
    finish === "matte"
      ? { roughness: 0.92, metalness: 0.0 }
      : finish === "metallic"
        ? { roughness: 0.16, metalness: 0.92, clearcoat: 0.5 }
        : finish === "holographic"
          ? {
              roughness: 0.18,
              metalness: 0.55,
              iridescence: 1.0,
              iridescenceIOR: 1.65,
              clearcoat: 0.9,
            }
          : { roughness: 0.24, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.15 };
  const paper = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    map: mapTex,
    ...paperProps,
  });
  const satin = new THREE.MeshPhysicalMaterial({
    color: ribbonColorHex[look.ribbon] || ribbonColors.brass,
    roughness: 0.29,
    metalness: 0.55,
    clearcoat: 0.55,
  });
  const round = look.shape === "round";
  const bodyGeo = round
    ? new THREE.CylinderGeometry(w / 2, w / 2, h, 48)
    : new THREE.BoxGeometry(w, h, d);
  mesh(bodyGeo, paper, [0, h / 2, 0], group);
  mesh(
    round
      ? new THREE.CylinderGeometry(w / 2 + 0.023, w / 2 + 0.023, 0.12, 48)
      : new THREE.BoxGeometry(w + 0.045, 0.12, d + 0.045),
    paper,
    [0, h - 0.035, 0],
    group,
  );
  const band = 0.105;
  mesh(
    new THREE.BoxGeometry(band, h + 0.04, 0.025),
    satin,
    [0, h / 2, d / 2 + 0.013],
    group,
  );
  mesh(
    new THREE.BoxGeometry(band, h + 0.04, 0.025),
    satin,
    [0, h / 2, -d / 2 - 0.013],
    group,
  );
  mesh(
    new THREE.BoxGeometry(0.025, h + 0.04, band),
    satin,
    [w / 2 + 0.013, h / 2, 0],
    group,
  );
  mesh(
    new THREE.BoxGeometry(0.025, h + 0.04, band),
    satin,
    [-w / 2 - 0.013, h / 2, 0],
    group,
  );
  mesh(
    new THREE.BoxGeometry(w + 0.05, 0.022, band),
    satin,
    [0, h + 0.038, 0],
    group,
  );
  mesh(
    new THREE.BoxGeometry(band, 0.022, d + 0.05),
    satin,
    [0, h + 0.038, 0],
    group,
  );
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, h + 0.06, 0),
      new THREE.Vector3(side * 0.16, h + 0.24, 0),
      new THREE.Vector3(side * 0.25, h + 0.13, 0.02),
      new THREE.Vector3(0, h + 0.06, 0),
    ]);
    mesh(
      new THREE.TubeGeometry(curve, 22, 0.025, 8, false),
      satin,
      null,
      group,
    );
  }
  mesh(new THREE.SphereGeometry(0.055, 12, 8), satin, [0, h + 0.085, 0], group);
  return group;
}

// Smooth glazed ceramic bell-shaped tier using LatheGeometry (matches reference look).
function makeCeramicTierGeometry(bottomR, topR, height) {
  const pts = [];
  const wall = Math.min(0.055, bottomR * 0.08);
  // Inner underside slightly recessed
  pts.push(new THREE.Vector2(Math.max(0.08, topR * 0.4), height * 0.12));
  pts.push(new THREE.Vector2(bottomR - wall * 1.4, 0.01));
  // Rounded bottom lip
  pts.push(new THREE.Vector2(bottomR - wall * 0.45, 0));
  pts.push(new THREE.Vector2(bottomR, height * 0.04));
  // Gently curved outer conical profile
  const steps = 10;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = 1 - Math.pow(1 - t, 1.15);
    const bell = Math.sin(t * Math.PI) * (bottomR - topR) * 0.08;
    const r = bottomR + (topR - bottomR) * ease - bell;
    const y = height * (0.06 + t * 0.84);
    pts.push(new THREE.Vector2(r, y));
  }
  // Rounded top shoulder curving inward
  pts.push(new THREE.Vector2(topR * 0.96, height * 0.95));
  pts.push(new THREE.Vector2(topR * 0.84, height));
  pts.push(new THREE.Vector2(Math.max(0.05, topR * 0.3), height));
  return new THREE.LatheGeometry(pts, 72);
}

function makeCandyCaneTexture() {
  return canvasTexture((ctx, s) => {
    ctx.fillStyle = "#f9f6f0";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#c93030";
    for (let i = -s; i < s * 2; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 28, 0);
      ctx.lineTo(i + 28 + s, s);
      ctx.lineTo(i + s, s);
      ctx.closePath();
      ctx.fill();
    }
  }, 256);
}

function makePlasterTexture() {
  return canvasTexture((ctx, s) => {
    ctx.fillStyle = "#f0efe9";
    ctx.fillRect(0, 0, s, s);
    const r = seeded("plaster-floor");
    const specks = ["#d5d3ca", "#c6c4ba", "#e2dfd5", "#b7b5ab", "#dbd8ce"];
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = specks[Math.floor(r() * specks.length)];
      const x = r() * s;
      const y = r() * s;
      const sz = 1 + r() * 4.5;
      ctx.beginPath();
      ctx.ellipse(x, y, sz, sz * (0.5 + r() * 0.7), r() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 512);
}

function makeWoodTexture() {
  return canvasTexture((ctx, s) => {
    const r = seeded("wood-floor");
    const planks = 7;
    const ph = s / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * ph;
      const tones = ["#b88b5a", "#be9261", "#ae8252", "#c39766", "#b28656"];
      ctx.fillStyle = tones[Math.floor(r() * tones.length)];
      ctx.fillRect(0, y, s, ph);
      // Subtle wood grain lines
      for (let g = 0; g < 18; g++) {
        ctx.strokeStyle = r() > 0.5 ? "#7a532e22" : "#e6c39620";
        ctx.lineWidth = 1 + r() * 2;
        ctx.beginPath();
        const gy = y + r() * ph;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(
          s * 0.33,
          gy + (r() - 0.5) * 6,
          s * 0.66,
          gy + (r() - 0.5) * 6,
          s,
          gy,
        );
        ctx.stroke();
      }
      // Horizontal plank seam
      ctx.strokeStyle = "#4d3117bb";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
      // Vertical staggered plank joints
      const jointCount = 2;
      for (let j = 0; j < jointCount; j++) {
        const jx = ((j * s) / jointCount + (p * 113) % s) % s;
        ctx.beginPath();
        ctx.moveTo(jx, y);
        ctx.lineTo(jx, y + ph);
        ctx.stroke();
      }
    }
  }, 512);
}

function makeGrassTexture() {
  return canvasTexture((ctx, s) => {
    ctx.fillStyle = "#5c8044";
    ctx.fillRect(0, 0, s, s);
    const r = seeded("grass-floor");
    const greens = ["#4d7037", "#678d4c", "#749c56", "#456530", "#7ba45d"];
    for (let i = 0; i < 4200; i++) {
      ctx.fillStyle = greens[Math.floor(r() * greens.length)];
      ctx.fillRect(r() * s, r() * s, 2 + r() * 3, 2 + r() * 6);
    }
  }, 512);
}

function makeSkirtTexture() {
  return canvasTexture((ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.fillStyle = "#f2eee6";
    ctx.fillRect(0, 0, s, s);
    // Scalloped red velvet/felt skirt circle
    const outerR = s * 0.41;
    const teeth = 110;
    ctx.beginPath();
    for (let i = 0; i <= teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? outerR : outerR - 7;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, outerR);
    grad.addColorStop(0, "#8f2222");
    grad.addColorStop(0.75, "#9c2828");
    grad.addColorStop(1, "#7c1c1c");
    ctx.fillStyle = grad;
    ctx.fill();
    // Subtle felt texture flecks
    const r = seeded("red-skirt");
    for (let i = 0; i < 2000; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * (outerR - 6);
      ctx.fillStyle = r() > 0.5 ? "#ffffff08" : "#00000010";
      ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2, 2);
    }
    // Gold dashed stitched inner ring
    ctx.save();
    ctx.strokeStyle = "#d9b76c";
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }, 512);
}

function makeFloor(floor, group) {
  const baseSide =
    floor === "wood"
      ? material("#7d5630", { roughness: 0.72 })
      : floor === "grass"
        ? material("#3e592d", { roughness: 0.9 })
        : floor === "snow"
          ? material("#c8d6dc", { roughness: 0.85 })
          : material("#d9d5cc", { roughness: 0.75 });
  mesh(
    new THREE.CylinderGeometry(2.64, 2.56, 0.22, 96),
    baseSide,
    [0, 0.09, 0],
    group,
  );
  let topMat;
  if (floor === "wood") {
    const tex = makeWoodTexture();
    topMat = material("#ffffff", { map: tex, roughness: 0.58 });
  } else if (floor === "grass") {
    const tex = makeGrassTexture();
    topMat = material("#ffffff", { map: tex, roughness: 0.95 });
  } else if (floor === "snow") {
    topMat = material("#eff5f7", { roughness: 0.9 });
  } else if (floor === "skirt") {
    const tex = makeSkirtTexture();
    topMat = material("#ffffff", { map: tex, roughness: 0.82 });
  } else {
    const tex = makePlasterTexture();
    topMat = material("#ffffff", { map: tex, roughness: 0.66 });
  }
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.66, 2.66, 0.14, 96),
    topMat,
  );
  disc.position.set(0, 0.25, 0);
  disc.receiveShadow = true;
  disc.castShadow = true;
  group.add(disc);
  // Extra sparkle flecks for snow floor
  if (floor === "snow") {
    const random = seeded("snow-floor");
    const flecks = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.022, 6, 5),
      material("#ffffff", { roughness: 0.95 }),
      160,
    );
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < 160; i++) {
      const a = random() * Math.PI * 2;
      const r = Math.sqrt(random()) * 2.55;
      matrix.makeTranslation(Math.cos(a) * r, 0.322, Math.sin(a) * r);
      flecks.setMatrixAt(i, matrix);
    }
    group.add(flecks);
  }
}

function makeTopper(type, gold, glow, y, group) {
  const extrudeOpts = {
    depth: 0.08,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 3,
    steps: 1,
  };
  let obj;
  if (type === "diamond") {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.36);
    shape.lineTo(0.19, 0);
    shape.lineTo(0, -0.36);
    shape.lineTo(-0.19, 0);
    shape.closePath();
    obj = mesh(new THREE.ExtrudeGeometry(shape, extrudeOpts), gold, [0, y, -0.04], group);
  } else if (type === "heart") {
    const s = new THREE.Shape();
    s.moveTo(0, -0.24);
    s.bezierCurveTo(0.02, -0.24, 0.32, -0.02, 0.32, 0.14);
    s.bezierCurveTo(0.32, 0.3, 0.12, 0.34, 0, 0.18);
    s.bezierCurveTo(-0.12, 0.34, -0.32, 0.3, -0.32, 0.14);
    s.bezierCurveTo(-0.32, -0.02, -0.02, -0.24, 0, -0.24);
    obj = mesh(new THREE.ExtrudeGeometry(s, extrudeOpts), gold, [0, y - 0.02, -0.04], group);
  } else if (type === "moon") {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.28, -Math.PI * 0.65, Math.PI * 0.65, false);
    s.absarc(0.12, 0.04, 0.22, Math.PI * 0.52, -Math.PI * 0.58, true);
    s.closePath();
    obj = mesh(new THREE.ExtrudeGeometry(s, extrudeOpts), gold, [-0.04, y, -0.04], group);
  } else if (type === "flower") {
    obj = new THREE.Group();
    obj.position.set(0, y, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 + Math.PI / 2;
      const petal = mesh(
        new THREE.SphereGeometry(0.135, 16, 12),
        gold,
        [Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0],
        obj,
      );
      petal.scale.set(1, 1, 0.45);
    }
    mesh(new THREE.SphereGeometry(0.09, 14, 10), gold, [0, 0, 0.04], obj);
    group.add(obj);
  } else {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.145 : 0.35;
      const x = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i) shape.lineTo(x, py);
      else shape.moveTo(x, py);
    }
    shape.closePath();
    obj = mesh(new THREE.ExtrudeGeometry(shape, extrudeOpts), gold, [0, y, -0.04], group);
  }
  obj.rotation.y = 0.12;
  const starLight = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.42,
    }),
  );
  starLight.position.set(0, y, 0.12);
  starLight.scale.set(1.15, 1.15, 1);
  group.add(starLight);
}

function makeGingerbread(group, position, angle, icingMat, cookieMat) {
  const g = new THREE.Group();
  g.position.set(...position);
  g.rotation.y = -angle + Math.PI / 2;
  // Head
  mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.032, 16), cookieMat, [0, 0.075, 0], g).rotation.x = Math.PI / 2;
  // Torso
  mesh(new THREE.BoxGeometry(0.095, 0.11, 0.032), cookieMat, [0, -0.02, 0], g);
  // Arms
  mesh(new THREE.BoxGeometry(0.185, 0.04, 0.03), cookieMat, [0, 0.015, 0], g);
  // Legs
  const leftLeg = mesh(new THREE.BoxGeometry(0.04, 0.085, 0.03), cookieMat, [-0.03, -0.1, 0], g);
  leftLeg.rotation.z = -0.22;
  const rightLeg = mesh(new THREE.BoxGeometry(0.04, 0.085, 0.03), cookieMat, [0.03, -0.1, 0], g);
  rightLeg.rotation.z = 0.22;
  // Icing eyes & buttons
  mesh(new THREE.SphereGeometry(0.01, 8, 6), icingMat, [-0.018, 0.085, 0.018], g);
  mesh(new THREE.SphereGeometry(0.01, 8, 6), icingMat, [0.018, 0.085, 0.018], g);
  mesh(new THREE.SphereGeometry(0.01, 8, 6), icingMat, [0, 0.0, 0.018], g);
  mesh(new THREE.SphereGeometry(0.01, 8, 6), icingMat, [0, -0.038, 0.018], g);
  group.add(g);
}

function makeCandyCane(group, position, angle, caneMat) {
  const g = new THREE.Group();
  g.position.set(...position);
  g.rotation.y = -angle + Math.PI / 2;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.14, 0),
    new THREE.Vector3(0, 0.05, 0),
    new THREE.Vector3(0.015, 0.115, 0),
    new THREE.Vector3(0.06, 0.12, 0),
    new THREE.Vector3(0.08, 0.065, 0),
  ]);
  mesh(new THREE.TubeGeometry(curve, 20, 0.024, 10, false), caneMat, null, g);
  group.add(g);
}

function makeOrnaments(style, tiersData, goldMat, group) {
  if (style === "none") return;
  const ceramicPalette = ["#b84333", "#d4ae4c", "#dfb0b4", "#efeae0"];
  const glassPalette = ["#b51f29", "#d9b25f", "#c9d4de", "#1f6b53", "#2b5891"];
  const vintagePalette = ["#9c2e35", "#c8a35c", "#d6ccb8", "#6d7d6e"];
  const caneTex = style === "candy" ? makeCandyCaneTexture() : null;
  if (caneTex) {
    caneTex.wrapS = caneTex.wrapT = THREE.RepeatWrapping;
    caneTex.repeat.set(2, 1);
  }
  const caneMat = caneTex ? material("#ffffff", { map: caneTex, roughness: 0.22, clearcoat: 0.6 }) : null;
  const cookieMat = style === "gingerbread" ? material("#9e6234", { roughness: 0.82 }) : null;
  const icingMat = style === "gingerbread" ? material("#f7f4ee", { roughness: 0.65 }) : null;

  tiersData.forEach(({ bottomR, y }, i) => {
    const count = Math.max(2, Math.round(bottomR * 3.4));
    for (let j = 0; j < count; j++) {
      const a = (j * Math.PI * 2) / count + i * 1.13 + 0.3;
      const dist = bottomR + 0.02;
      const x = Math.cos(a) * dist;
      const z = Math.sin(a) * dist;
      const hookY = y + 0.04;
      // Small gold pin/hook connecting ornament to the ceramic tier lip
      mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8),
        goldMat,
        [x, hookY - 0.04, z],
        group,
      );
      const pos = [x, hookY - 0.145, z];
      if (style === "candy") {
        makeCandyCane(group, [x, hookY - 0.12, z], a, caneMat);
      } else if (style === "gingerbread") {
        makeGingerbread(group, [x, hookY - 0.12, z], a, icingMat, cookieMat);
      } else if (style === "vintage") {
        const col = vintagePalette[(j + i * 2) % vintagePalette.length];
        const vMat = new THREE.MeshPhysicalMaterial({
          color: col,
          metalness: 0.55,
          roughness: 0.26,
          clearcoat: 0.7,
        });
        const drop = mesh(new THREE.SphereGeometry(0.095, 16, 14), vMat, pos, group);
        drop.scale.set(0.88, 1.32, 0.88);
        mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.05, 10), goldMat, [x, hookY - 0.03, z], group);
      } else if (style === "glass") {
        const col = glassPalette[(j + i * 2) % glassPalette.length];
        const gMat = new THREE.MeshPhysicalMaterial({
          color: col,
          metalness: 0.72,
          roughness: 0.12,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
        });
        mesh(new THREE.SphereGeometry(0.115, 22, 16), gMat, pos, group);
        mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.045, 12), goldMat, [x, hookY - 0.045, z], group);
      } else {
        // Ceramic matte pastel baubles (matches screenshot!)
        const col = ceramicPalette[(j + i * 2) % ceramicPalette.length];
        const cMat = new THREE.MeshPhysicalMaterial({
          color: col,
          roughness: 0.5,
          metalness: 0.02,
          clearcoat: 0.2,
        });
        mesh(new THREE.SphereGeometry(0.125, 22, 16), cMat, pos, group);
        mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10), goldMat, [x, hookY - 0.025, z], group);
      }
    }
  });
}

function glowTexture() {
  return canvasTexture((ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255, 252, 232, 1)");
    g.addColorStop(0.22, "rgba(255, 214, 120, 0.95)");
    g.addColorStop(0.55, "rgba(255, 172, 68, 0.42)");
    g.addColorStop(1, "rgba(255, 140, 36, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }, 128);
}

function makeLights(mode, tiersData, glow, group) {
  if (mode === "none") return;
  const lightPoints = [];
  const colorfulPalette = ["#ff5c5c", "#50a6ff", "#ffd15c", "#5ee389", "#ff77b7"];
  const totalPoints = 128;
  for (let i = 0; i < totalPoints; i++) {
    const t = i / (totalPoints - 1);
    const y = 0.86 + t * 3.15;
    const r = 1.66 * (1 - t * 0.78) + 0.055;
    const a = t * Math.PI * 13;
    lightPoints.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const wire = material("#25302b", { roughness: 0.78 });
  mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(lightPoints),
      180,
      0.011,
      5,
      false,
    ),
    wire,
    null,
    group,
  );
  // Subtle draped gold bead garlands hugging the bottom of each ceramic tier
  const beadGold = new THREE.MeshPhysicalMaterial({
    color: "#dfbe72",
    metalness: 0.85,
    roughness: 0.22,
  });
  const beadGeo = new THREE.SphereGeometry(0.022, 7, 6);
  const matrix = new THREE.Matrix4();
  const beadMatrices = [];
  tiersData.forEach(({ bottomR, y }, ti) => {
    const beads = Math.max(18, Math.round(bottomR * 22));
    for (let b = 0; b < beads; b++) {
      const a = (b / beads) * Math.PI * 2;
      const sag = Math.abs(Math.sin(a * 3 + ti)) * 0.06;
      const bx = Math.cos(a) * (bottomR + 0.028);
      const bz = Math.sin(a) * (bottomR + 0.028);
      const m = new THREE.Matrix4().makeTranslation(bx, y + 0.055 - sag, bz);
      beadMatrices.push(m);
    }
  });
  const beadMesh = new THREE.InstancedMesh(beadGeo, beadGold, beadMatrices.length);
  beadMatrices.forEach((m, i) => beadMesh.setMatrixAt(i, m));
  group.add(beadMesh);

  const blinkGroups = [];
  let innerGlow;
  if (mode === "colorful") {
    const bulbGeo = new THREE.SphereGeometry(0.046, 10, 8);
    const groupCount = 3;
    const buckets = Array.from({ length: groupCount }, () => ({
      pos: [],
      col: [],
      mats: [],
    }));
    lightPoints.forEach((p, i) => {
      if (i % 2 !== 0) return;
      const gi = Math.floor(i / 2) % groupCount;
      const hex = colorfulPalette[Math.floor(i / 2) % colorfulPalette.length];
      const bMat = material(hex, { emissive: hex, emissiveIntensity: 3.4 });
      const b = new THREE.Mesh(bulbGeo, bMat);
      b.position.copy(p);
      group.add(b);
      const c = new THREE.Color(hex);
      buckets[gi].pos.push(p.x, p.y, p.z);
      buckets[gi].col.push(c.r, c.g, c.b);
      buckets[gi].mats.push(bMat);
    });
    buckets.forEach((bucket, gi) => {
      const gGeo = new THREE.BufferGeometry();
      gGeo.setAttribute("position", new THREE.Float32BufferAttribute(bucket.pos, 3));
      gGeo.setAttribute("color", new THREE.Float32BufferAttribute(bucket.col, 3));
      const gMat = new THREE.PointsMaterial({
        map: glow,
        vertexColors: true,
        size: 0.68,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.95,
      });
      group.add(new THREE.Points(gGeo, gMat));
      blinkGroups.push({
        glowMat: gMat,
        bulbMats: bucket.mats,
        baseSize: 0.68,
        phase: (gi * Math.PI * 2) / groupCount,
      });
    });
    innerGlow = new THREE.PointLight("#ffe4c2", 3.6, 7.5, 1.6);
    innerGlow.position.set(0, 2.35, 0.35);
    group.add(innerGlow);
  } else {
    const bulbGeo = new THREE.SphereGeometry(0.046, 9, 7);
    const groupCount = 3;
    const buckets = Array.from({ length: groupCount }, () => ({
      pos: [],
      mats: [],
      bMat: material("#fff8dc", {
        emissive: "#ffbe44",
        emissiveIntensity: 3.8,
      }),
    }));
    lightPoints.forEach((p, i) => {
      const gi = i % groupCount;
      const b = new THREE.Mesh(bulbGeo, buckets[gi].bMat);
      b.position.copy(p);
      group.add(b);
      buckets[gi].pos.push(p.x, p.y, p.z);
      buckets[gi].mats = [buckets[gi].bMat];
    });
    buckets.forEach((bucket, gi) => {
      const lightsGeo = new THREE.BufferGeometry();
      lightsGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(bucket.pos, 3),
      );
      const gMat = new THREE.PointsMaterial({
        map: glow,
        color: "#ffd98c",
        size: 0.68,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.96,
      });
      group.add(new THREE.Points(lightsGeo, gMat));
      blinkGroups.push({
        glowMat: gMat,
        bulbMats: bucket.mats,
        baseSize: 0.68,
        phase: (gi * Math.PI * 2) / groupCount,
      });
    });
    innerGlow = new THREE.PointLight("#ffd070", 3.8, 7.8, 1.6);
    innerGlow.position.set(0, 2.35, 0.35);
    group.add(innerGlow);
  }
  group.userData.lightAnim = { blinkGroups, innerGlow };
}

function resolveStyle(options = {}) {
  const glaze =
    options.glaze ||
    themeToGlaze[options.theme] ||
    defaultTreeStyle.glaze;
  return {
    glaze: glazeColors[glaze] ? glaze : defaultTreeStyle.glaze,
    topper: topperLabels[options.topper]
      ? options.topper
      : defaultTreeStyle.topper,
    lights: lightLabels[options.lights]
      ? options.lights
      : defaultTreeStyle.lights,
    ornaments: ornamentLabels[options.ornaments]
      ? options.ornaments
      : defaultTreeStyle.ornaments,
    floor: floorLabels[options.floor] ? options.floor : defaultTreeStyle.floor,
  };
}

function makeReindeer(brownMat, darkMat, antlerMat, isLead = false) {
  const deer = new THREE.Group();
  // Torso
  const body = mesh(new THREE.BoxGeometry(0.11, 0.1, 0.24), brownMat, [0, 0.12, 0], deer);
  body.castShadow = false;
  // Neck & head
  const neck = mesh(new THREE.BoxGeometry(0.06, 0.12, 0.06), brownMat, [0, 0.2, 0.1], deer);
  neck.rotation.x = 0.25;
  mesh(new THREE.BoxGeometry(0.075, 0.07, 0.11), brownMat, [0, 0.26, 0.15], deer);
  // Antlers
  for (const s of [-1, 1]) {
    const a1 = mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.09, 6), antlerMat, [s * 0.032, 0.32, 0.12], deer);
    a1.rotation.z = s * -0.45;
    a1.rotation.x = -0.35;
    const a2 = mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.05, 5), antlerMat, [s * 0.05, 0.34, 0.1], deer);
    a2.rotation.z = s * -0.8;
  }
  // Tiny tail
  mesh(new THREE.SphereGeometry(0.025, 6, 5), material("#f3efe6", { roughness: 0.9 }), [0, 0.15, -0.13], deer);
  // Lead reindeer Rudolph gets a tiny warm glowing red nose
  if (isLead) {
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 6),
      material("#ff3b3b", { emissive: "#ff2a2a", emissiveIntensity: 2.2 }),
    );
    nose.position.set(0, 0.255, 0.215);
    deer.add(nose);
  }
  // 4 animated legs
  const legs = [];
  const legCoords = [
    [-0.035, 0.06, 0.08],
    [0.035, 0.06, 0.08],
    [-0.035, 0.06, -0.08],
    [0.035, 0.06, -0.08],
  ];
  legCoords.forEach(([lx, ly, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly + 0.04, lz);
    mesh(new THREE.BoxGeometry(0.026, 0.11, 0.026), darkMat, [0, -0.05, 0], pivot);
    deer.add(pivot);
    legs.push(pivot);
  });
  deer.userData.legs = legs;
  return deer;
}

function makeSantaSleigh() {
  const rig = new THREE.Group();
  const redMat = new THREE.MeshPhysicalMaterial({
    color: "#9f2626",
    roughness: 0.32,
    clearcoat: 0.65,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: "#d9b563",
    metalness: 0.85,
    roughness: 0.24,
  });
  const darkMat = material("#3b281d", { roughness: 0.85 });
  const brownMat = material("#7a4f30", { roughness: 0.8 });
  const creamMat = material("#f6f2ea", { roughness: 0.85 });
  const skinMat = material("#f1c8ad", { roughness: 0.72 });
  const antlerMat = material("#593a24", { roughness: 0.82 });

  // Sleigh base & runners
  const sleigh = new THREE.Group();
  for (const s of [-1, 1]) {
    const runner = mesh(new THREE.BoxGeometry(0.024, 0.022, 0.54), goldMat, [s * 0.13, 0.02, 0], sleigh);
    runner.castShadow = false;
    const curl = mesh(new THREE.TorusGeometry(0.048, 0.011, 6, 12, Math.PI * 1.1), goldMat, [s * 0.13, 0.068, 0.27], sleigh);
    curl.rotation.y = Math.PI / 2;
  }
  // Curved red sleigh body
  mesh(new THREE.BoxGeometry(0.28, 0.14, 0.38), redMat, [0, 0.11, -0.02], sleigh);
  // Gold side trim
  mesh(new THREE.BoxGeometry(0.3, 0.022, 0.4), goldMat, [0, 0.18, -0.02], sleigh);
  // High backrest
  const back = mesh(new THREE.BoxGeometry(0.28, 0.16, 0.04), redMat, [0, 0.22, -0.19], sleigh);
  back.rotation.x = -0.2;
  // Tiny gift sack piled behind Santa
  mesh(new THREE.SphereGeometry(0.11, 12, 10), material("#2d5a43", { roughness: 0.85 }), [0.02, 0.22, -0.1], sleigh);
  mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), material("#d4a84f", { roughness: 0.4 }), [-0.07, 0.24, -0.12], sleigh);

  // Miniature Santa sitting in the sleigh
  const santa = new THREE.Group();
  santa.position.set(0, 0.18, 0.04);
  mesh(new THREE.CylinderGeometry(0.072, 0.085, 0.13, 12), redMat, [0, 0.06, 0], santa);
  mesh(new THREE.BoxGeometry(0.16, 0.028, 0.12), creamMat, [0, 0.11, 0], santa);
  mesh(new THREE.SphereGeometry(0.056, 12, 10), skinMat, [0, 0.165, 0.005], santa);
  // White beard
  mesh(new THREE.SphereGeometry(0.042, 10, 8), creamMat, [0, 0.14, 0.036], santa);
  // Santa hat + bobble
  const hat = mesh(new THREE.ConeGeometry(0.06, 0.11, 10), redMat, [0, 0.235, -0.015], santa);
  hat.rotation.x = -0.28;
  mesh(new THREE.SphereGeometry(0.022, 8, 6), creamMat, [0, 0.275, -0.048], santa);
  sleigh.add(santa);

  // Tiny warm lantern glowing on front of sleigh
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 8, 6),
    material("#ffe8a8", { emissive: "#f7c252", emissiveIntensity: 2.3 }),
  );
  lantern.position.set(0, 0.19, 0.2);
  sleigh.add(lantern);

  rig.add(sleigh);

  // Two reindeer pulling in front
  const backDeer = makeReindeer(brownMat, darkMat, antlerMat, false);
  backDeer.position.set(0, 0.02, 0.6);
  const leadDeer = makeReindeer(brownMat, darkMat, antlerMat, true);
  leadDeer.position.set(0, 0.06, 1.05);
  rig.add(backDeer, leadDeer);

  // Golden reins connecting sleigh to reindeer
  for (const s of [-0.05, 0.05]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 1.4, 0.19, 0.16),
      new THREE.Vector3(s, 0.16, 0.42),
      new THREE.Vector3(s * 0.8, 0.2, 0.68),
      new THREE.Vector3(s * 0.7, 0.24, 1.08),
    ]);
    mesh(new THREE.TubeGeometry(curve, 16, 0.006, 4, false), goldMat, null, rig);
  }

  // Slight scale so it reads as a charming miniature orbiting the tree
  rig.scale.setScalar(0.92);
  rig.userData.deers = [backDeer, leadDeer];
  return rig;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
function easeOutBack(t, overshoot = 1.18) {
  const c1 = overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function makeTree(options, gifts = []) {
  const group = new THREE.Group();
  const style = resolveStyle(options);
  const glazeSpec = glazeColors[style.glaze];

  // Floor + trunk + crafted brass base collar + tiny holly sprigs (appears first in drop-in sequence)
  const baseGroup = new THREE.Group();
  makeFloor(style.floor, baseGroup);
  const trunk = material("#473528", { roughness: 0.82 });
  mesh(
    new THREE.CylinderGeometry(0.19, 0.21, 0.62, 28),
    trunk,
    [0, 0.58, 0],
    baseGroup,
  );
  // Crafted brass trunk collar grounding the tree into the base
  const brassCollar = new THREE.MeshPhysicalMaterial({
    color: "#cfa959",
    metalness: 0.82,
    roughness: 0.28,
  });
  mesh(
    new THREE.CylinderGeometry(0.26, 0.34, 0.1, 32),
    brassCollar,
    [0, 0.36, 0],
    baseGroup,
  );
  // Delicate holly leaves & red berry clusters tucked around the base
  const hollyGreen = material("#2d5a3e", { roughness: 0.55 });
  const berryRed = material("#a8242e", { roughness: 0.22, clearcoat: 0.6 });
  for (let h = 0; h < 6; h++) {
    const a = (h / 6) * Math.PI * 2 + 0.35;
    const hr = 0.42;
    const sprig = new THREE.Group();
    sprig.position.set(Math.cos(a) * hr, 0.34, Math.sin(a) * hr);
    sprig.rotation.y = -a;
    for (const s of [-0.45, 0.45]) {
      const leaf = mesh(new THREE.SphereGeometry(0.065, 10, 8), hollyGreen, [0.06, 0.02, s * 0.08], sprig);
      leaf.scale.set(1.5, 0.35, 0.72);
      leaf.rotation.y = s;
    }
    for (const [bx, bz] of [[0.02, 0], [0.06, 0.03], [0.06, -0.03]]) {
      mesh(new THREE.SphereGeometry(0.028, 8, 6), berryRed, [bx, 0.048, bz], sprig);
    }
    baseGroup.add(sprig);
  }
  group.add(baseGroup);

  // Glossy glazed ceramic tree tiers (7 stacked smooth bell tiers)
  const ceramic = new THREE.MeshPhysicalMaterial({
    color: glazeSpec.hex,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.94,
    clearcoatRoughness: 0.12,
  });
  const gold = new THREE.MeshPhysicalMaterial({
    color: "#d9b766",
    metalness: 0.82,
    roughness: 0.24,
    emissive: "#6b4810",
    emissiveIntensity: 0.12,
  });

  const tiersCount = 7;
  const tiersData = [];
  const tierGroups = [];
  for (let i = 0; i < tiersCount; i++) {
    const t = i / (tiersCount - 1);
    const bottomR = 1.66 * (1 - t * 0.75);
    const topR = bottomR * (i === tiersCount - 1 ? 0.62 : 0.78);
    const height = 0.58 - t * 0.12;
    const y = 0.76 + i * 0.455;
    const info = { bottomR, topR, height, y };
    tiersData.push(info);
    const tg = new THREE.Group();
    tg.position.y = y;
    mesh(makeCeramicTierGeometry(bottomR, topR, height), ceramic, [0, 0, 0], tg);
    // Attach this tier's ornaments directly to the tier so they drop together!
    makeOrnaments(style.ornaments, [{ bottomR, topR, height, y: 0 }], gold, tg);
    group.add(tg);
    tierGroups.push({ group: tg, restY: y, index: i });
  }

  const glow = glowTexture();
  const lightsGroup = new THREE.Group();
  makeLights(style.lights, tiersData, glow, lightsGroup);
  group.add(lightsGroup);

  const lastTier = tiersData[tiersData.length - 1];
  const topperRestY = lastTier.y + lastTier.height + 0.42;
  const topperGroup = new THREE.Group();
  topperGroup.position.y = topperRestY;
  // Finial stem connecting the top ceramic tier seamlessly into the gold topper
  mesh(
    new THREE.CylinderGeometry(0.024, 0.05, 0.28, 14),
    gold,
    [0, -0.34, 0],
    topperGroup,
  );
  makeTopper(style.topper, gold, glow, 0, topperGroup);
  group.add(topperGroup);

  const giftItems = [];
  gifts.slice(0, 36).forEach((gift, i) => {
    const item = makeGift(gift);
    const random = seeded(gift.id || String(i));
    const ring = i < 11 ? 0 : 1;
    const slot = ring ? i - 11 : i;
    // Spread gifts gracefully around & behind the tree so Santa glides past them
    const angle =
      (i === 0 ? Math.PI * 0.85 : i === 1 ? -Math.PI * 0.72 : 0.4) +
      (slot * (ring ? 12 : 5) * 2 * Math.PI) / (ring ? 25 : 11) +
      (ring ? 0.48 : 0);
    const radius = ring ? 2.28 : 1.72;
    const restY = 0.32;
    item.position.set(Math.sin(angle) * radius, restY, Math.cos(angle) * radius);
    item.rotation.y = angle + random() * 0.7 - 0.25;
    const scale = ring ? 0.56 : 0.8;
    item.scale.setScalar(scale);
    group.add(item);
    giftItems.push({ group: item, restY, restScale: scale, index: i });
  });

  // Santa sleigh + reindeer + falling snow trail (ONLY visible once the tree receives its first gift!)
  const hasGifts = gifts.length > 0;
  let santaRig = null;
  let sleighTrail = null;
  if (hasGifts) {
    santaRig = makeSantaSleigh();
    group.add(santaRig);
    // Soft falling snow particles emitted behind Santa's sleigh
    const trailCount = 72;
    const trailPositions = new Float32Array(trailCount * 3);
    const trailAges = new Float32Array(trailCount);
    for (let i = 0; i < trailCount; i++) {
      trailPositions[i * 3] = 0;
      trailPositions[i * 3 + 1] = -20;
      trailPositions[i * 3 + 2] = 0;
      trailAges[i] = i / trailCount;
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.PointsMaterial({
      color: "#ffffff",
      size: 0.075,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    sleighTrail = new THREE.Points(trailGeo, trailMat);
    group.add(sleighTrail);
    group.userData.santaRig = santaRig;
    group.userData.sleighTrail = {
      points: sleighTrail,
      ages: trailAges,
      cursor: 0,
      spawnAcc: 0,
    };
  }

  // Apply assembly progress at elapsed seconds `elapsed`.
  function applyIntro(elapsed) {
    // 1. Platform + trunk settle in (0.00s - 0.32s)
    const bt = clamp01(elapsed / 0.32);
    const bs = 0.86 + 0.14 * easeOutBack(bt, 0.9);
    baseGroup.scale.set(bs, Math.max(0.01, bs), bs);
    baseGroup.visible = elapsed >= 0;

    // 2. Ceramic tiers + ornaments drop bottom-to-top (0.10s onwards)
    tierGroups.forEach(({ group: tg, restY, index }) => {
      const start = 0.08 + index * 0.085;
      const local = clamp01((elapsed - start) / 0.48);
      tg.visible = elapsed >= start - 0.01;
      const eased = easeOutBack(local, 1.05);
      tg.position.y = restY + (1 - eased) * 1.9;
      const s = 0.9 + 0.1 * easeOutCubic(local);
      tg.scale.set(s, s, s);
    });

    // 3. String lights appear once lower/mid tiers are seated
    const lt = clamp01((elapsed - 0.52) / 0.38);
    lightsGroup.visible = lt > 0.02;
    const ls = 0.94 + 0.06 * easeOutCubic(lt);
    lightsGroup.scale.set(ls, ls, ls);

    // 4. Gold topper pops onto peak
    const tt = clamp01((elapsed - 0.78) / 0.38);
    topperGroup.visible = tt > 0.01;
    const ts = Math.max(0.01, easeOutBack(tt, 1.6));
    topperGroup.scale.setScalar(ts);
    topperGroup.position.y = topperRestY + (1 - easeOutCubic(tt)) * 0.95;

    // 5. Gift boxes drop from high above the tree with soft landing bounce
    giftItems.forEach(({ group: g, restY, restScale, index }) => {
      const start = 0.86 + Math.min(index, 12) * 0.09;
      const local = clamp01((elapsed - start) / 0.52);
      g.visible = elapsed >= start;
      if (!g.visible) return;
      const drop = easeOutBack(local, 0.85);
      g.position.y = restY + (1 - drop) * 4.2;
      // Subtle squash on landing right around local 0.72..1.0
      const bounce =
        local > 0.68 ? Math.sin(((local - 0.68) / 0.32) * Math.PI) * 0.11 : 0;
      g.scale.set(
        restScale * (1 + bounce),
        restScale * (1 - bounce * 0.85),
        restScale * (1 + bounce),
      );
    });

    return elapsed >= 0.86 + Math.min(giftItems.length, 12) * 0.09 + 0.56;
  }

  group.userData.applyIntro = applyIntro;
  group.userData.giftItems = giftItems;
  group.userData.lightsGroup = lightsGroup;
  return group;
}

function disposeObject(object) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  object.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    if (o.geometry) geometries.add(o.geometry);
    if (o.material)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        materials.add(m);
        for (const value of Object.values(m))
          if (value?.isTexture) textures.add(value);
      }
  });
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}

export function createStage(element, { preview = false, onError } = {}) {
  const isGiftPreview = preview === true || preview === "gift";
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    onError?.();
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  element.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.72;
  room.dispose();
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
  camera.position.set(
    isGiftPreview ? 2.5 : 5.4,
    isGiftPreview ? 2.1 : 4.9,
    isGiftPreview ? 3.5 : 10.6,
  );
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, isGiftPreview ? 0.37 : 2.12, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.72;
  controls.maxPolarAngle = 1.48;
  controls.autoRotateSpeed = 0.38;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  controls.autoRotate = !paused;
  scene.add(new THREE.HemisphereLight("#ffffff", "#b8b4aa", 1.25));
  const light = new THREE.DirectionalLight("#fff8eb", 2.0);
  light.position.set(-4.5, 9, 5.5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.left = -5;
  light.shadow.camera.right = 5;
  light.shadow.camera.top = 6;
  light.shadow.camera.bottom = -4;
  light.shadow.bias = -0.0005;
  light.shadow.radius = 4;
  scene.add(light);
  const rim = new THREE.DirectionalLight("#eef4f6", 1.0);
  rim.position.set(5, 4, -5);
  scene.add(rim);

  // Soft shadow catcher under the circular platform so it floats naturally on the warm light canvas.
  if (!isGiftPreview) {
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.14 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.02;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);
  }

  let content;
  let introElapsed = 0;
  let introDone = reduced.matches;
  let hasAnimatedOnce = false;

  function update(next) {
    activeJump = null;
    if (content) {
      scene.remove(content);
      disposeObject(content);
    }
    content = isGiftPreview
      ? makeGift(next.look)
      : makeTree(next.style || { theme: next.theme }, next.gifts);
    scene.add(content);
    if (content.userData.applyIntro) {
      if (!hasAnimatedOnce && !reduced.matches && preview !== "tree") {
        introElapsed = 0;
        introDone = false;
        hasAnimatedOnce = true;
        content.userData.applyIntro(0);
      } else {
        content.userData.applyIntro(10);
        introDone = true;
      }
    }
  }
  function replay() {
    if (!content?.userData.applyIntro || reduced.matches) return;
    introElapsed = 0;
    introDone = false;
    content.userData.applyIntro(0);
  }
  let snowPoints = null;
  if (!isGiftPreview && preview !== "tree") {
    const r = seeded("winter-snow-effect");
    const count = 160;
    const positions = [];
    for (let i = 0; i < count; i++)
      positions.push((r() - 0.5) * 14, r() * 7.5, (r() - 0.5) * 10);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    const flakeTex = canvasTexture((ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.45, "rgba(255,250,245,0.85)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    }, 32);
    snowPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: flakeTex,
        color: "#fffcf8",
        size: 0.13,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    scene.add(snowPoints);
  }
  function resize() {
    const w = Math.max(1, element.clientWidth);
    const h = Math.max(1, element.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const dist = isGiftPreview
      ? 3.1
      : preview === "tree"
        ? 11.4
        : camera.aspect < 0.85
          ? 14.6
          : 12.2;
    if (!isGiftPreview && preview !== "tree") {
      // Shift tree smoothly into the upper canvas on mobile so it clears the bottom sheet
      controls.target.set(0, camera.aspect < 0.85 ? 1.25 : 2.12, 0);
    }
    const direction = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(direction, dist);
    controls.update();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();
  let frame;
  let last = performance.now();
  let santaTime = 0;
  let glowTime = 0;
  let jumpCooldown = 2.4;
  let activeJump = null;
  function animate(now) {
    const dt = Math.min((now - last) / 1000, 0.04);
    last = now;
    if (!document.hidden) {
      if (content?.userData.applyIntro && !introDone) {
        introElapsed += dt;
        if (content.userData.applyIntro(introElapsed)) introDone = true;
      }
      // Rhythmic per-group Christmas light blinking (alternating twinkling waves)
      const lightAnim = content?.userData.lightsGroup?.userData.lightAnim;
      if (lightAnim && !paused && !reduced.matches) {
        glowTime += dt;
        const groups = lightAnim.blinkGroups || [];
        groups.forEach(({ glowMat, bulbMats, baseSize, phase }) => {
          // Sharp-ish twinkling wave so bulbs noticeably blink on and softly dim
          const wave = Math.sin(glowTime * 4.2 + phase);
          const on = wave > -0.1 ? 1 : 0.14;
          const smooth = 0.5 + 0.5 * Math.sin(glowTime * 4.2 + phase);
          const intensity = Math.max(0.12, smooth * 0.55 + on * 0.45);
          glowMat.opacity = intensity * 0.98;
          glowMat.size = baseSize * (0.55 + intensity * 0.58);
          bulbMats.forEach((m) => {
            m.emissiveIntensity = 0.35 + intensity * 3.8;
          });
        });
        if (lightAnim.innerGlow) {
          lightAnim.innerGlow.intensity =
            2.6 + 1.1 * (0.5 + 0.5 * Math.sin(glowTime * 3.1));
        }
      }
      // Playful occasional jump & tiny wiggle on a wrapped gift under the tree
      const giftItems = content?.userData.giftItems;
      if (introDone && giftItems?.length && !paused && !reduced.matches) {
        if (!activeJump) {
          jumpCooldown -= dt;
          if (jumpCooldown <= 0) {
            const pick = giftItems[Math.floor(Math.random() * giftItems.length)];
            activeJump = { item: pick, t: 0, baseRotZ: pick.group.rotation.z };
            jumpCooldown = 2.8 + Math.random() * 2.4;
          }
        } else {
          activeJump.t += dt / 0.68;
          const { item, t } = activeJump;
          if (t >= 1) {
            item.group.position.y = item.restY;
            item.group.rotation.z = activeJump.baseRotZ;
            item.group.scale.setScalar(item.restScale);
            activeJump = null;
          } else {
            const arc = Math.sin(t * Math.PI);
            const hop = arc * 0.42;
            item.group.position.y = item.restY + hop;
            item.group.rotation.z = activeJump.baseRotZ + Math.sin(t * Math.PI * 3) * 0.09 * arc;
            const squash =
              t < 0.14
                ? Math.sin((t / 0.14) * Math.PI) * 0.12
                : t > 0.84
                  ? Math.sin(((t - 0.84) / 0.16) * Math.PI) * 0.11
                  : -arc * 0.06;
            item.group.scale.set(
              item.restScale * (1 + squash),
              item.restScale * (1 - squash * 0.9),
              item.restScale * (1 + squash),
            );
          }
        }
      }
      // Santa sleigh & reindeer orbit behind & around the tree ONLY when the tree has >= 1 gift!
      const rig = content?.userData.santaRig;
      if (rig) {
        if (!paused) santaTime += dt;
        const angle = reduced.matches ? -Math.PI * 0.68 : santaTime * 0.52;
        const rx = 2.65;
        const rz = 2.35;
        const sx = Math.cos(angle) * rx;
        const sz = Math.sin(angle) * rz;
        // Gently rise higher when passing behind the tree
        const sy = 2.55 + Math.sin(angle * 2) * 0.34 + (sz < 0 ? 0.55 : -0.1);
        rig.position.set(sx, sy, sz);
        // Point forward along the tangent of the ellipse
        const tx = -Math.sin(angle) * rx;
        const tz = Math.cos(angle) * rz;
        rig.rotation.y = Math.atan2(tx, tz);
        rig.rotation.z = 0.08;
        rig.rotation.x = Math.cos(angle * 2) * 0.05;
        // Subtle leg gallop stride on both reindeer
        const deers = rig.userData.deers || [];
        deers.forEach((d, di) => {
          (d.userData.legs || []).forEach((leg, li) => {
            const phase = santaTime * 9.5 + di * 1.4 + (li < 2 ? 0 : Math.PI);
            leg.rotation.x = reduced.matches ? 0 : Math.sin(phase) * 0.45;
          });
        });

        // Update soft falling snow trail emitted from behind the sleigh
        const trail = content.userData.sleighTrail;
        if (trail && !paused && !reduced.matches) {
          const posAttr = trail.points.geometry.attributes.position;
          trail.spawnAcc += dt;
          while (trail.spawnAcc >= 0.045) {
            trail.spawnAcc -= 0.045;
            const i = trail.cursor;
            trail.cursor = (i + 1) % trail.ages.length;
            posAttr.setXYZ(
              i,
              sx + (Math.random() - 0.5) * 0.45,
              sy + (Math.random() - 0.5) * 0.25,
              sz + (Math.random() - 0.5) * 0.45,
            );
            trail.ages[i] = 0;
          }
          for (let i = 0; i < trail.ages.length; i++) {
            trail.ages[i] += dt * 0.26;
            if (trail.ages[i] < 1) {
              posAttr.setY(i, posAttr.getY(i) - dt * (0.48 + (i % 4) * 0.1));
              posAttr.setX(i, posAttr.getX(i) + Math.sin(santaTime * 2 + i) * dt * 0.08);
            } else {
              posAttr.setY(i, -20);
            }
          }
          posAttr.needsUpdate = true;
        }
      }
      if (snowPoints && !paused) {
        const p = snowPoints.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i) - dt * (0.07 + (i % 5) * 0.018);
          p.setY(i, y < 0 ? 6.5 : y);
        }
        p.needsUpdate = true;
      }
      controls.update(dt);
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
  return {
    update,
    replay,
    rotate(direction) {
      const offset = camera.position
        .clone()
        .sub(controls.target)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), direction * 0.45);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    },
    setPaused(value) {
      paused = value;
      controls.autoRotate = !value;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      disposeObject(scene);
      light.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

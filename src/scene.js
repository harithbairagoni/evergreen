import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const giftColors = {
  cranberry: "#a53240",
  pine: "#28634e",
  cream: "#eadfcb",
  midnight: "#29436b",
  blush: "#c88386",
  gold: "#c8a35c",
};
export const ribbonColors = {
  gold: "#e2bc72",
  silver: "#c2cddf",
  cream: "#f8e9cc",
  cranberry: "#8a2836",
  pine: "#214e3b",
};
export const themeColors = {
  classic: ["#185141", "#42735a", "#d4a95e", "#b63f45", "#e9d7ab"],
  frost: ["#355d68", "#7397a0", "#c2dce5", "#4c7ca8", "#eef9ff"],
  rose: ["#59424c", "#967580", "#ecc9a0", "#b95f70", "#f8dce0"],
};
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
function canvasTexture(draw, size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
function paperTexture(color, pattern) {
  return canvasTexture((ctx, s) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, s, s);
    if (pattern === "stripes") {
      ctx.strokeStyle = "#fff5dd55";
      ctx.lineWidth = 10;
      for (let x = -s; x < s * 2; x += 38) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + s, s);
        ctx.stroke();
      }
    } else if (pattern === "plaid") {
      for (let x = 0; x < s; x += 64) {
        ctx.fillStyle = "#f6d78c45";
        ctx.fillRect(x, 0, 15, s);
        ctx.fillRect(0, x, s, 15);
        ctx.fillStyle = "#17282035";
        ctx.fillRect(x + 19, 0, 5, s);
        ctx.fillRect(0, x + 19, s, 5);
      }
    } else if (pattern === "stars") {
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
  });
}
export function makeGift(look) {
  const group = new THREE.Group();
  const [w, h, d] = sizes[look.shape] || sizes.cube;
  const paper = material("#ffffff", {
    map: paperTexture(
      giftColors[look.color] || giftColors.cranberry,
      look.pattern,
    ),
    roughness: 0.42,
    metalness: 0.06,
  });
  const satin = new THREE.MeshPhysicalMaterial({
    color: ribbonColors[look.ribbon] || ribbonColors.gold,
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

function makeTier(radius, height, phase, color1, color2) {
  const points = [],
    colors = [],
    indices = [];
  const rows = 12,
    columns = 80;
  const dark = new THREE.Color(color1),
    light = new THREE.Color(color2);
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    for (let col = 0; col <= columns; col++) {
      const a = (col / columns) * Math.PI * 2;
      const scallop =
        (Math.cos(a * 11 + phase) * 0.075 + Math.cos(a * 7 - phase) * 0.025) *
        Math.pow(1 - t, 2);
      const r =
        radius *
        (Math.pow(1 - t, 0.73) * (0.92 + 0.08 * Math.sin(Math.PI * t)) +
          scallop);
      const y =
        height * t - 0.05 * Math.cos(a * 11 + phase) * Math.pow(1 - t, 4);
      points.push(Math.cos(a) * r, y, Math.sin(a) * r);
      const shade =
        0.28 + 0.25 * Math.sin(t * Math.PI) + 0.1 * Math.cos(a * 11 + phase);
      const c = dark.clone().lerp(light, shade);
      colors.push(c.r, c.g, c.b);
      if (row < rows && col < columns) {
        const i = row * (columns + 1) + col;
        indices.push(
          i,
          i + columns + 1,
          i + 1,
          i + 1,
          i + columns + 1,
          i + columns + 2,
        );
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(points, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
function starShape() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.16 : 0.35;
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    i ? shape.lineTo(x, y) : shape.moveTo(x, y);
  }
  shape.closePath();
  return shape;
}
function glowTexture() {
  return canvasTexture((ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "#fff8dfff");
    g.addColorStop(0.2, "#ffe0a0aa");
    g.addColorStop(1, "#e7ac5700");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }, 64);
}
function makeTree(theme, gifts) {
  const group = new THREE.Group(),
    palette = themeColors[theme] || themeColors.classic;
  const snow = material("#dce8e4", { roughness: 0.89 });
  const base = material("#334c43", { metalness: 0.24, roughness: 0.5 });
  mesh(
    new THREE.CylinderGeometry(2.66, 2.55, 0.22, 96),
    base,
    [0, 0.08, 0],
    group,
  );
  mesh(
    new THREE.CylinderGeometry(2.69, 2.65, 0.15, 96),
    snow,
    [0, 0.25, 0],
    group,
  );
  const trunk = material("#725143", { roughness: 0.85 });
  mesh(
    new THREE.CylinderGeometry(0.19, 0.29, 0.74, 24),
    trunk,
    [0, 0.67, 0],
    group,
  );
  const ceramic = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.41,
    clearcoat: 0.55,
    clearcoatRoughness: 0.36,
    side: THREE.DoubleSide,
  });
  const tiers = 10;
  for (let i = 0; i < tiers; i++) {
    const radius = 1.76 * Math.pow(1 - i / (tiers + 0.8), 0.86);
    const y = 0.82 + i * 0.365;
    mesh(
      makeTier(radius, 0.79, i * 0.76, palette[0], palette[1]),
      ceramic,
      [0, y, 0],
      group,
    );
    if (i % 2 === 0) {
      const count = Math.max(4, Math.ceil(radius * 5));
      for (let j = 0; j < count; j++) {
        const a = (j * Math.PI * 2) / count + i * 0.65;
        const position = [
          Math.cos(a) * radius * 0.87,
          y + 0.075,
          Math.sin(a) * radius * 0.87,
        ];
        const mat = material(palette[2 + ((j + i) % 3)], {
          metalness: 0.46,
          roughness: 0.2,
        });
        mesh(
          new THREE.SphereGeometry(0.105 + 0.018 * (j % 3), 16, 12),
          mat,
          position,
          group,
        );
        mesh(
          new THREE.CylinderGeometry(0.034, 0.033, 0.045, 12),
          material("#cfad68", { metalness: 0.8, roughness: 0.28 }),
          [position[0], position[1] + 0.13, position[2]],
          group,
        );
      }
    }
  }
  const gold = new THREE.MeshPhysicalMaterial({
    color: "#f2c56d",
    metalness: 0.75,
    roughness: 0.28,
    emissive: "#966018",
    emissiveIntensity: 0.17,
  });
  const star = mesh(
    new THREE.ExtrudeGeometry(starShape(), {
      depth: 0.07,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.034,
      bevelSegments: 3,
      steps: 1,
    }),
    gold,
    [0, 4.75, -0.035],
    group,
  );
  star.rotation.y = 0.16;
  const glow = glowTexture();
  const starLight = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.48,
    }),
  );
  starLight.position.set(0, 4.75, 0.12);
  starLight.scale.set(1.18, 1.18, 1);
  group.add(starLight);
  const lightPoints = [];
  for (let i = 0; i < 165; i++) {
    const t = i / 164,
      y = 0.92 + t * 3.36,
      r = 1.79 * Math.pow(1 - (y - 0.82) / 4.2, 0.89),
      a = t * Math.PI * 15;
    lightPoints.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const wire = material("#23382e", { roughness: 0.8 });
  mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(lightPoints),
      220,
      0.012,
      5,
      false,
    ),
    wire,
    null,
    group,
  );
  const bulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.035, 9, 7),
    material("#fbe7b5", { emissive: "#f9b852", emissiveIntensity: 2 }),
    lightPoints.length,
  );
  const matrix = new THREE.Matrix4();
  lightPoints.forEach((p, i) => {
    matrix.makeTranslation(p.x, p.y, p.z);
    bulbs.setMatrixAt(i, matrix);
  });
  group.add(bulbs);
  const lightsGeo = new THREE.BufferGeometry();
  lightsGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      lightPoints.flatMap((p) => [p.x, p.y, p.z]),
      3,
    ),
  );
  group.add(
    new THREE.Points(
      lightsGeo,
      new THREE.PointsMaterial({
        map: glow,
        color: "#fadc9b",
        size: 0.24,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
      }),
    ),
  );
  gifts.slice(0, 36).forEach((gift, i) => {
    const item = makeGift(gift),
      random = seeded(gift.id || String(i));
    const ring = i < 11 ? 0 : 1,
      slot = ring ? i - 11 : i;
    const angle =
        0.16 +
        (slot * (ring ? 12 : 5) * 2 * Math.PI) / (ring ? 25 : 11) +
        (ring ? 0.48 : 0),
      radius = ring ? 2.34 : 1.76;
    item.position.set(Math.sin(angle) * radius, 0.34, Math.cos(angle) * radius);
    item.rotation.y = angle + random() * 0.7 - 0.25;
    const scale = ring ? 0.58 : 0.83;
    item.scale.setScalar(scale);
    group.add(item);
  });
  // Snow flecks give the base a tactile surface without external textures.
  const random = seeded("snow");
  const flecks = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.022, 6, 5),
    material("#ffffff", { roughness: 1 }),
    150,
  );
  for (let i = 0; i < 150; i++) {
    const a = random() * Math.PI * 2,
      r = Math.sqrt(random()) * 2.57;
    matrix.makeTranslation(Math.cos(a) * r, 0.327, Math.sin(a) * r);
    flecks.setMatrixAt(i, matrix);
  }
  group.add(flecks);
  return group;
}
function disposeObject(object) {
  const geometries = new Set(),
    materials = new Set(),
    textures = new Set();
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
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  element.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
  camera.position.set(
    preview ? 2.5 : 7.8,
    preview ? 2.1 : 6.1,
    preview ? 3.5 : 10.8,
  );
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, preview ? 0.37 : 2.18, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.78;
  controls.maxPolarAngle = 1.48;
  controls.autoRotateSpeed = 0.35;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  controls.autoRotate = !paused;
  scene.add(new THREE.HemisphereLight("#d9edf8", "#3c5147", 0.95));
  const light = new THREE.DirectionalLight("#fff0d2", 2.3);
  light.position.set(-4, 8, 5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.left = -5;
  light.shadow.camera.right = 5;
  light.shadow.camera.top = 6;
  light.shadow.camera.bottom = -4;
  light.shadow.bias = -0.0005;
  scene.add(light);
  const rim = new THREE.DirectionalLight("#9dd8dc", 1.15);
  rim.position.set(5, 4, -5);
  scene.add(rim);
  let content;
  function update(next) {
    if (content) {
      scene.remove(content);
      disposeObject(content);
    }
    content = preview ? makeGift(next.look) : makeTree(next.theme, next.gifts);
    scene.add(content);
  }
  let snowPoints = null;
  if (!preview) {
    const r = seeded("winter"),
      positions = [];
    for (let i = 0; i < 115; i++)
      positions.push((r() - 0.5) * 12, r() * 7, (r() - 0.5) * 9);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    snowPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: "#dcebe4",
        size: 0.035,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    );
    scene.add(snowPoints);
  }
  function resize() {
    const w = Math.max(1, element.clientWidth),
      h = Math.max(1, element.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const dist = preview ? 3.1 : camera.aspect < 0.85 ? 15.6 : 13.1;
    const direction = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(direction, dist);
    controls.update();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();
  let frame;
  let last = performance.now();
  function animate(now) {
    const dt = Math.min((now - last) / 1000, 0.04);
    last = now;
    if (!document.hidden) {
      if (snowPoints && !paused) {
        const p = snowPoints.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i) - dt * (0.1 + (i % 5) * 0.022);
          p.setY(i, y < 0 ? 7 : y);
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

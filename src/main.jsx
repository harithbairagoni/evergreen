import React, { useEffect, useId, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Copy,
  Gift,
  ImagePlus,
  LockKeyhole,
  Mail,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  TreePine,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  createStage,
  defaultTreeStyle,
  floorLabels,
  giftColorLabels,
  giftColors,
  giftMaterials,
  glazeColors,
  lightLabels,
  ornamentLabels,
  ribbonColorLabels,
  ribbonColors,
  topperLabels,
} from "./scene.js";
import { startMusic } from "./music.js";
import "./styles.css";

const icon = { size: 19, strokeWidth: 1.7, "aria-hidden": true };
const defaultLook = {
  shape: "cube",
  material: "glossy",
  color: "sealing",
  ribbon: "brass",
  pattern: "solid",
};
const EMOJI_CHOICES = [
  "🎄",
  "🎁",
  "✨",
  "❤️",
  "❄️",
  "⭐",
  "🎅",
  "🦌",
  "🕯️",
  "🍪",
  "🧦",
  "🥂",
  "🎶",
  "🌟",
  "💖",
  "🥳",
];
const formShapes = {
  cube: "Cube",
  tall: "Tall",
  flat: "Flat",
  round: "Hatbox",
};
const demoGifts = [
  {
    id: "demo-0",
    shape: "cube",
    material: "glossy",
    color: "sealing",
    ribbon: "brass",
    pattern: "solid",
  },
  {
    id: "demo-1",
    shape: "tall",
    material: "stripes",
    color: "ivory",
    ribbon: "forest",
    pattern: "stripes",
  },
  {
    id: "demo-2",
    shape: "flat",
    material: "tartan",
    color: "forest",
    ribbon: "brass",
    pattern: "plaid",
  },
];
function extractTreeCode(raw) {
  const value = (raw || "").trim();
  const urlMatch = value.match(/\/(?:t|a)\/([\w-]+)/i);
  if (urlMatch) return urlMatch[1];
  return value.replace(/[^a-zA-Z0-9_-]/g, "");
}
async function compressImage(file, maxDim = 1080, quality = 0.78) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Unsupported image format."));
    el.src = dataUrl;
  });
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}
const keyStorage = (id) => `evergreen:owner:${id}`;
function storedKey(id) {
  try {
    return localStorage.getItem(keyStorage(id)) || "";
  } catch {
    return "";
  }
}
function storeKey(id, key) {
  try {
    localStorage.setItem(keyStorage(id), key);
    return true;
  } catch {
    return false;
  }
}
function getInitialKey(id) {
  const key = new URLSearchParams(location.hash.slice(1)).get("owner");
  return key || storedKey(id);
}
function publicLink(id) {
  return `${location.origin}/t/${id}`;
}
async function request(path, { method = "GET", data, ownerKey } = {}) {
  const response = await fetch(path, {
    method,
    signal: AbortSignal.timeout(15000),
    headers: {
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...(ownerKey ? { "x-owner-key": ownerKey } : {}),
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Something went wrong.");
  return body;
}
function dateLabel(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}
function christmas() {
  const now = Date.now(),
    year = new Date(now).getUTCFullYear(),
    day = Date.UTC(year, 11, 25);
  return now < day ? day : Date.UTC(year + 1, 11, 25);
}
function timeParts(ms) {
  const minutes = Math.max(0, Math.floor(ms / 60000));
  return [
    Math.floor(minutes / 1440),
    Math.floor(minutes / 60) % 24,
    minutes % 60,
  ];
}
function EvergreenLogo() {
  return (
    <span className="evergreen-logo">
      <svg
        viewBox="0 0 36 40"
        width="26"
        height="29"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M18 1.5l1.6 3.5 3.8.5-2.8 2.6.7 3.7-3.3-1.9-3.3 1.9.7-3.7-2.8-2.6 3.8-.5L18 1.5z"
          fill="#c7a24f"
        />
        <path
          d="M18 11.5c-2.1 0-4.8 5.2-6.4 7.1-.3.4 0 1 .6 1h11.6c.6 0 .9-.6.6-1-1.6-1.9-4.3-7.1-6.4-7.1z"
          fill="#5e7f6f"
        />
        <path
          d="M18 18c-3.5 0-7.2 6-9.5 8.1-.4.4-.1 1.1.5 1.1h18c.6 0 .9-.7.5-1.1-2.3-2.1-6-8.1-9.5-8.1z"
          fill="#3f6152"
        />
        <path
          d="M18 24.8c-4.8 0-9.5 6.4-12.2 8.5-.5.4-.2 1.2.4 1.2h23.6c.6 0 .9-.8.4-1.2-2.7-2.1-7.4-8.5-12.2-8.5z"
          fill="#21352d"
        />
        <rect x="15.8" y="34.2" width="4.4" height="4.2" rx="1" fill="#70523c" />
      </svg>
      <span className="evergreen-wordmark">Evergreen</span>
    </span>
  );
}
function CountdownLine({ unlockAt, serverNow, unlocked, onExpire }) {
  const [now, setNow] = useState(Date.now());
  const offset = useRef(0);
  useEffect(() => {
    offset.current = serverNow ? serverNow - Date.now() : 0;
  }, [serverNow]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const remaining = unlockAt - now - offset.current;
  const wasExpired = useRef(false);
  useEffect(() => {
    if (remaining <= 0 && !unlocked && !wasExpired.current) {
      wasExpired.current = true;
      onExpire?.();
    }
  }, [remaining, unlocked, onExpire]);
  if (unlocked)
    return (
      <p className="countdown-inline opened-inline">
        <Sparkles size={14} aria-hidden="true" /> Christmas is here. Open your
        wishes.
      </p>
    );
  const [days, hours, mins] = timeParts(remaining);
  const label =
    days > 0
      ? `${days} ${days === 1 ? "day" : "days"} ${hours} h`
      : hours > 0
        ? `${hours} h ${mins} m`
        : `${mins} m`;
  return (
    <p className="countdown-inline">
      <strong>{label}</strong> left to leave a gift before it’s opened.
    </p>
  );
}
function Stage({
  style,
  gifts,
  look,
  preview = false,
  paused = false,
  stageRef,
}) {
  const host = useRef(null),
    controller = useRef(null),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const stage = createStage(host.current, {
      preview,
      onError: () => setFailed(true),
    });
    controller.current = stage;
    if (stageRef) stageRef.current = stage;
    return () => {
      stage?.dispose();
      if (stageRef) stageRef.current = null;
    };
  }, [preview]);
  useEffect(() => {
    controller.current?.update({ style, gifts, look });
  }, [style, gifts, look]);
  useEffect(() => {
    controller.current?.setPaused(paused);
  }, [paused]);
  return (
    <div
      className={`stage-host ${preview ? "preview-stage" : ""}`}
      ref={host}
      role="img"
      aria-label={
        preview === true || preview === "gift"
          ? "3D gift preview"
          : "Interactive Christmas tree surrounded by wrapped gifts"
      }
    >
      {failed && (
        <div className="scene-fallback">
          <TreePine size={preview ? 60 : 140} strokeWidth={0.8} />
          <p>3D rendering is unavailable on this device.</p>
        </div>
      )}
    </div>
  );
}
function Modal({
  title,
  subtitle,
  onClose,
  children,
  wide = false,
  extraWide = false,
  locked = false,
}) {
  const element = useRef(null),
    headingId = useId();
  useEffect(() => {
    const opener = document.activeElement,
      dialog = element.current;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, []);
  return (
    <dialog
      className={`modal ${wide ? "wide" : ""} ${extraWide ? "extra-wide" : ""}`}
      ref={element}
      aria-labelledby={headingId}
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) onClose();
      }}
      onClick={(e) => {
        if (!locked && e.target === element.current) onClose();
      }}
    >
      <div className="modal-inner">
        <header className="modal-header">
          <div>
            <h2 id={headingId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button
            className="icon-button close"
            aria-label="Close dialog"
            disabled={locked}
            onClick={onClose}
          >
            <X {...icon} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
function TopperIcon({ type }) {
  if (type === "diamond")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5L18 12l-6 9.5L6 12z" />
      </svg>
    );
  if (type === "heart")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20s-7-4.5-8.5-9A5 5 0 0 1 12 6.5 5 5 0 0 1 20.5 11C19 15.5 12 20 12 20z" />
      </svg>
    );
  if (type === "moon")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <path d="M16.5 15.5A7 7 0 0 1 11 4a7.5 7.5 0 1 0 8.5 10.5 6.8 6.8 0 0 1-3 1z" />
      </svg>
    );
  if (type === "flower")
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="2.2" />
        <circle cx="12" cy="6.8" r="2.8" />
        <circle cx="17" cy="10.4" r="2.8" />
        <circle cx="15.1" cy="16.2" r="2.8" />
        <circle cx="8.9" cy="16.2" r="2.8" />
        <circle cx="7" cy="10.4" r="2.8" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.6 5.5 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.8z" />
    </svg>
  );
}
function LightsIcon({ type }) {
  const bulbs =
    type === "warm"
      ? ["#f6c453", "#f8d474", "#f6c453"]
      : type === "colorful"
        ? ["#e05248", "#4f95df", "#f4b942"]
        : ["none", "none", "none"];
  return (
    <svg viewBox="0 0 48 22" width="44" height="20" fill="none" aria-hidden="true">
      <path d="M3 5c10 10 32 10 42 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {[12, 24, 36].map((cx, i) => (
        <g key={cx}>
          <rect x={cx - 1.5} y={i === 1 ? 10 : 8} width="3" height="2.4" fill="currentColor" rx="0.6" />
          <circle
            cx={cx}
            cy={i === 1 ? 15.2 : 13.2}
            r="3"
            fill={bulbs[i]}
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </g>
      ))}
    </svg>
  );
}
function OrnamentIcon({ type }) {
  if (type === "glass")
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <path d="M14 3.5a2 2 0 1 1 0 4" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11.2" y="6.8" width="5.6" height="3.2" rx="1" fill="#c9a45c" />
        <circle cx="14" cy="17" r="7.2" fill="#9f2a2a" />
        <circle cx="11.5" cy="14.5" r="2" fill="#ffffff55" />
      </svg>
    );
  if (type === "vintage")
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <rect x="11.5" y="5.5" width="5" height="3" rx="0.8" fill="#b89652" />
        <ellipse cx="14" cy="16" rx="5.8" ry="8" fill="#d9be83" />
        <path d="M11 10.5c1.5 3.5 1.5 7.5 0 11M17 10.5c-1.5 3.5-1.5 7.5 0 11" stroke="#8a6b2d55" strokeWidth="1.1" />
      </svg>
    );
  if (type === "ceramic")
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <path d="M12.5 5.5a1.5 1.5 0 1 1 3 0" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11.2" y="6.8" width="5.6" height="3" rx="0.8" fill="#d5cab4" />
        <circle cx="14" cy="17" r="7.2" fill="#ece7db" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  if (type === "candy")
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <path d="M10.5 11.5a4 4 0 1 1 8 0v12.5" stroke="#c83535" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M10.5 11.5a4 4 0 1 1 8 0v12.5" stroke="#f7f4ee" strokeWidth="3.6" strokeDasharray="3.2 4" strokeLinecap="butt" />
      </svg>
    );
  if (type === "gingerbread")
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <circle cx="14" cy="7.5" r="4" fill="#9c6132" />
        <path d="M7.5 13.5h13M14 11.5v7.5M14 18.5l-3.5 5.5M14 18.5l3.5 5.5" stroke="#9c6132" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="12.6" cy="7.1" r="0.8" fill="#fff" />
        <circle cx="15.4" cy="7.1" r="0.8" fill="#fff" />
        <circle cx="14" cy="14" r="0.8" fill="#fff" />
        <circle cx="14" cy="16.8" r="0.8" fill="#fff" />
      </svg>
    );
  return (
    <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="14" cy="6.8" r="1.8" />
      <circle cx="14" cy="16.5" r="7" />
    </svg>
  );
}
function FloorIcon({ type }) {
  const palette = {
    plaster: { top: "#eceae3", side: "#cfccc2" },
    wood: { top: "#b88959", side: "#845d36" },
    grass: { top: "#648b47", side: "#44632f" },
    snow: { top: "#eef4f6", side: "#c4d2d8" },
    skirt: { top: "#9e2929", side: "#d9d4ca" },
  }[type];
  return (
    <svg viewBox="0 0 40 24" width="38" height="22" fill="none" aria-hidden="true">
      <path d="M4 10v4c0 3.3 7.2 6 16 6s16-2.7 16-6v-4H4z" fill={palette.side} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <ellipse cx="20" cy="10" rx="16" ry="6" fill={palette.top} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      {type === "skirt" && (
        <ellipse cx="20" cy="10" rx="11.5" ry="4" fill="none" stroke="#e4c274" strokeWidth="1.2" strokeDasharray="2 2" />
      )}
      {type === "wood" && (
        <path d="M7 8h26M5.5 11.5h29" stroke="#6c4824" strokeOpacity="0.55" strokeWidth="0.9" />
      )}
    </svg>
  );
}
function TreeCustomizerDialog({
  mode = "create",
  initialTree,
  ownerKey,
  onClose,
  onSaved,
}) {
  const [name, setName] = useState(initialTree?.name || "");
  const [style, setStyle] = useState({
    glaze: initialTree?.glaze || defaultTreeStyle.glaze,
    topper: initialTree?.topper || defaultTreeStyle.topper,
    lights: initialTree?.lights || defaultTreeStyle.lights,
    ornaments: initialTree?.ornaments || defaultTreeStyle.ornaments,
    floor: initialTree?.floor || defaultTreeStyle.floor,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key, value) => setStyle((old) => ({ ...old, [key]: value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (mode === "edit" && initialTree) {
        const updated = await request(`/api/trees/${initialTree.id}`, {
          method: "PATCH",
          ownerKey,
          data: { name, ...style },
        });
        onSaved?.(updated);
      } else {
        const { tree, ownerKey: newOwnerKey } = await request("/api/trees", {
          method: "POST",
          data: { name, ...style },
        });
        storeKey(tree.id, newOwnerKey);
        location.assign(`/t/${tree.id}#owner=${newOwnerKey}`);
      }
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal
      extraWide
      locked={saving}
      title={mode === "edit" ? "Customize your tree" : "Make your tree"}
      subtitle="Choose how it looks. You can change it any time."
      onClose={onClose}
    >
      <div className="customizer-layout">
        <div className="tree-preview">
          <Stage
            preview="tree"
            style={style}
            gifts={initialTree?.gifts || demoGifts}
            paused={false}
          />
          <div className="preview-caption">
            <span
              className="material-dot"
              style={{ background: glazeColors[style.glaze]?.hex }}
            />
            {glazeColors[style.glaze]?.label} · {topperLabels[style.topper]} ·{" "}
            {floorLabels[style.floor]}
          </div>
        </div>
        <form onSubmit={submit} className="form-stack customizer-form">
          <label className="field">
            Your name
            <input
              autoFocus={mode === "create"}
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Harith"
              autoComplete="given-name"
            />
          </label>
          <fieldset>
            <legend>
              Glaze{" "}
              <span className="selected-label">
                {glazeColors[style.glaze]?.label}
              </span>
            </legend>
            <div className="glaze-grid">
              {Object.entries(glazeColors).map(([id, spec]) => (
                <button
                  key={id}
                  type="button"
                  className={`glaze-swatch ${style.glaze === id ? "selected" : ""}`}
                  style={{ "--swatch": spec.hex }}
                  aria-label={spec.label}
                  aria-pressed={style.glaze === id}
                  title={spec.label}
                  onClick={() => set("glaze", id)}
                />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Topper{" "}
              <span className="selected-label">
                {topperLabels[style.topper]}
              </span>
            </legend>
            <div className="tile-grid cols-5">
              {Object.entries(topperLabels).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`tile-option ${style.topper === id ? "selected" : ""}`}
                  aria-pressed={style.topper === id}
                  onClick={() => set("topper", id)}
                >
                  <TopperIcon type={id} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Lights{" "}
              <span className="selected-label">
                {lightLabels[style.lights]}
              </span>
            </legend>
            <div className="tile-grid cols-3">
              {Object.entries(lightLabels).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`tile-option ${style.lights === id ? "selected" : ""}`}
                  aria-pressed={style.lights === id}
                  onClick={() => set("lights", id)}
                >
                  <LightsIcon type={id} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Ornaments{" "}
              <span className="selected-label">
                {ornamentLabels[style.ornaments]}
              </span>
            </legend>
            <div className="tile-grid cols-3">
              {Object.entries(ornamentLabels).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`tile-option ${style.ornaments === id ? "selected" : ""}`}
                  aria-pressed={style.ornaments === id}
                  onClick={() => set("ornaments", id)}
                >
                  <OrnamentIcon type={id} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Floor{" "}
              <span className="selected-label">
                {floorLabels[style.floor]}
              </span>
            </legend>
            <div className="tile-grid cols-5">
              {Object.entries(floorLabels).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`tile-option ${style.floor === id ? "selected" : ""}`}
                  aria-pressed={style.floor === id}
                  onClick={() => set("floor", id)}
                >
                  <FloorIcon type={id} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </fieldset>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="button primary full" disabled={saving} type="submit">
            {saving
              ? mode === "edit"
                ? "Saving…"
                : "Creating tree…"
              : mode === "edit"
                ? "Save changes"
                : "Make my tree"}{" "}
            <ArrowRight {...icon} />
          </button>
          <p className="fine-print">
            <LockKeyhole size={14} /> Free, no account needed. Wishes stay
            private until Christmas.
          </p>
        </form>
      </div>
    </Modal>
  );
}
function PhotoCollage({ photos, onRemove, ownerKey }) {
  if (!photos?.length) return null;
  const count = Math.min(4, photos.length);
  const srcFor = (p) => {
    if (p.startsWith("data:") || p.startsWith("http")) return p;
    if (!ownerKey) return p;
    const sep = p.includes("?") ? "&" : "?";
    return `${p}${sep}ownerKey=${encodeURIComponent(ownerKey)}`;
  };
  return (
    <div className={`photo-collage count-${count}`}>
      {photos.slice(0, 4).map((p, idx) => (
        <div className="collage-cell" key={idx}>
          <img src={srcFor(p)} alt={`Attached gift photo ${idx + 1}`} />
          {onRemove && (
            <button
              type="button"
              className="collage-remove"
              aria-label={`Remove photo ${idx + 1}`}
              onClick={() => onRemove(idx)}
            >
              <X size={13} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
function PhotoBoothCard({ gift, ownerKey }) {
  const [printKey, setPrintKey] = useState(0);
  const srcFor = (p) => {
    if (p.startsWith("data:") || p.startsWith("http")) return p;
    if (!ownerKey) return p;
    const sep = p.includes("?") ? "&" : "?";
    return `${p}${sep}ownerKey=${encodeURIComponent(ownerKey)}`;
  };
  const photos = (gift.photos || []).slice(0, 4);
  const emojis = gift.emojis || [];
  const accent = giftColors[gift.color] || "#8c3026";
  const year = new Date(gift.createdAt || Date.now()).getUTCFullYear();

  return (
    <div className="booth-stage">
      <div className="booth-slot" aria-hidden="true">
        <span className="booth-slot-light" />
      </div>
      <div className="booth-paper-mask">
        <article
          key={printKey}
          className="booth-strip"
          style={{ "--strip-accent": accent }}
        >
          <header className="booth-header">
            <span className="booth-brand">EVERGREEN</span>
            <span className="booth-date">DEC 25 · {year}</span>
          </header>

          {photos.length > 0 ? (
            <div className={`booth-frames count-${photos.length}`}>
              {photos.map((p, idx) => (
                <div className="booth-frame" key={idx}>
                  <img
                    src={srcFor(p)}
                    alt={`Photo ${idx + 1} from ${gift.name}`}
                  />
                  <span className="booth-frame-no">0{idx + 1}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="booth-empty-frame">
              <div className="booth-empty-icon">
                {emojis.length ? emojis.slice(0, 3).join(" ") : "🎄"}
              </div>
              <span>A Christmas Wish</span>
            </div>
          )}

          {emojis.length > 0 && (
            <div className="booth-stickers" aria-hidden="true">
              {emojis.slice(0, 6).map((emoji, i) => (
                <span
                  key={i}
                  className={`booth-sticker pos-${i % 6}`}
                >
                  {emoji}
                </span>
              ))}
            </div>
          )}

          <div className="booth-caption">
            <h3>From {gift.name}</h3>
            <p>{gift.message}</p>
            <div className="booth-footer-stamp">
              <span className="booth-barcode" aria-hidden="true" />
              <span>WISH #{String(gift.id || "").slice(0, 6).toUpperCase()}</span>
            </div>
          </div>
        </article>
      </div>
      <button
        type="button"
        className="text-button booth-replay"
        onClick={() => setPrintKey((k) => k + 1)}
      >
        <RotateCcw size={14} /> Print again
      </button>
    </div>
  );
}
function OpenTreeDialog({ onClose }) {
  const [treeInput, setTreeInput] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    const code = extractTreeCode(treeInput);
    if (!code) {
      setError("Paste a tree link or enter its 6-character code.");
      return;
    }
    const cleanAccess = accessCode.trim();
    if (cleanAccess) {
      storeKey(code, cleanAccess);
      location.assign(`/t/${code}#owner=${encodeURIComponent(cleanAccess)}`);
    } else {
      location.assign(`/t/${code}`);
    }
  }

  return (
    <Modal
      title="Open your tree"
      subtitle="Paste your tree's link, or type its codes."
      onClose={onClose}
    >
      <form onSubmit={submit} className="form-stack">
        <label className="field">
          Tree code
          <input
            autoFocus
            required
            value={treeInput}
            onChange={(e) => {
              setTreeInput(e.target.value);
              setError("");
            }}
            placeholder="k7qm2x or full link"
          />
          <span className="field-hint">
            The 6 letters and numbers at the end of your link, e.g.{" "}
            <code>/t/k7qm2x</code>
          </span>
        </label>
        <label className="field">
          Access code <span className="field-tag">Only if it’s yours</span>
          <input
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
            placeholder="ABCD-EFGH"
            maxLength={12}
          />
          <span className="field-hint">
            8 letters and numbers given when you made your tree. Without it you
            visit as a guest.
          </span>
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button primary full" type="submit">
          See the tree <ArrowRight {...icon} />
        </button>
      </form>
    </Modal>
  );
}
function ColorPicker({ label, value, choices, labels, onChange, grid = false }) {
  return (
    <fieldset>
      <legend>
        {label}{" "}
        <span className="selected-label">{labels[value] || value}</span>
      </legend>
      <div className={grid ? "wrap-color-grid" : "swatches"}>
        {Object.entries(choices).map(([id, hex]) => (
          <button
            key={id}
            type="button"
            className={`swatch ${value === id ? "selected" : ""}`}
            style={{ "--swatch": hex }}
            aria-label={labels[id] || id}
            aria-pressed={value === id}
            title={labels[id] || id}
            onClick={() => onChange(id)}
          >
            {value === id && <Check size={15} strokeWidth={2.4} />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
function GiftDialog({ tree, onClose, onSent }) {
  const [look, setLook] = useState(defaultLook);
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [emojis, setEmojis] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const set = (key, value) => setLook((old) => ({ ...old, [key]: value }));

  function toggleEmoji(emoji) {
    setEmojis((old) => {
      if (old.includes(emoji)) return old.filter((e) => e !== emoji);
      if (old.length >= 12) return old;
      return [...old, emoji];
    });
  }

  async function handlePhotos(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError("");
    const remaining = 4 - photos.length;
    if (remaining <= 0) {
      setError("You can attach up to 4 photos per gift.");
      return;
    }
    setPhotoBusy(true);
    try {
      const compressed = await Promise.all(
        files.slice(0, remaining).map((f) => compressImage(f)),
      );
      setPhotos((old) => [...old, ...compressed].slice(0, 4));
    } catch (err) {
      setError(err.message || "Could not process selected photo.");
    } finally {
      setPhotoBusy(false);
      e.target.value = "";
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (step === 1) {
      setStep(2);
      return;
    }
    setBusy(true);
    try {
      const gift = await request(`/api/trees/${tree.id}/gifts`, {
        method: "POST",
        data: {
          name,
          message,
          emojis,
          photos,
          shape: look.shape,
          material: look.material,
          color: look.color,
          ribbon: look.ribbon,
          pattern:
            look.material === "stripes"
              ? "stripes"
              : look.material === "tartan"
                ? "plaid"
                : "solid",
        },
      });
      onSent(gift);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      extraWide
      locked={busy}
      title={step === 1 ? `A gift for ${tree.name}` : "Write your wish"}
      subtitle={
        step === 1
          ? "Choose the box. It only appears under the tree after you send."
          : "Add a note, emoji stickers, and up to 4 photos for a collage."
      }
      onClose={onClose}
    >
      <div className="gift-layout">
        <div className="gift-preview">
          <Stage preview look={look} paused />
          <div className="preview-caption">
            <span
              className="material-dot"
              style={{ background: giftColors[look.color] }}
            />
            {formShapes[look.shape]} · {giftMaterials[look.material]?.label} ·{" "}
            {giftColorLabels[look.color]} · {ribbonColorLabels[look.ribbon]}{" "}
            ribbon
          </div>
        </div>
        <form className="form-stack gift-form" onSubmit={submit}>
          <div className="steps" aria-label={`Step ${step} of 2`}>
            <span className={step === 1 ? "current" : "done"}>
              1. Choose the box
            </span>
            <span className="step-line" />
            <span className={step === 2 ? "current" : ""}>2. Your message</span>
          </div>
          {step === 1 ? (
            <>
              <fieldset>
                <legend>Shape</legend>
                <div className="option-grid">
                  {Object.entries(formShapes).map(([id, label]) => (
                    <button
                      type="button"
                      key={id}
                      className={`option ${look.shape === id ? "selected" : ""}`}
                      aria-pressed={look.shape === id}
                      onClick={() => set("shape", id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Material</legend>
                <div className="material-grid">
                  {Object.entries(giftMaterials).map(([id, spec]) => (
                    <button
                      type="button"
                      key={id}
                      className={`material-tile ${look.material === id ? "selected" : ""}`}
                      aria-pressed={look.material === id}
                      onClick={() => set("material", id)}
                    >
                      <strong>{spec.label}</strong>
                      <em>{spec.sub}</em>
                    </button>
                  ))}
                </div>
              </fieldset>
              <ColorPicker
                label="Color"
                choices={giftColors}
                labels={giftColorLabels}
                value={look.color}
                grid
                onChange={(x) => set("color", x)}
              />
              <ColorPicker
                label="Ribbon"
                choices={ribbonColors}
                labels={ribbonColorLabels}
                value={look.ribbon}
                onChange={(x) => set("ribbon", x)}
              />
              <button className="button primary full" type="submit">
                Next: your message <ArrowRight {...icon} />
              </button>
            </>
          ) : (
            <>
              <label className="field">
                Your name
                <input
                  autoFocus
                  required
                  maxLength={50}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="given-name"
                />
              </label>
              <label className="field">
                Your Christmas message
                <textarea
                  required
                  maxLength={400}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Wishing you a little extra magic this Christmas…"
                />
                <span className="character-count">{message.length}/400</span>
              </label>
              <fieldset>
                <legend>
                  Emoji stickers{" "}
                  <span className="selected-label">
                    {emojis.length ? emojis.join(" ") : "Optional"}
                  </span>
                </legend>
                <div className="emoji-picker">
                  {EMOJI_CHOICES.map((emoji) => (
                    <button
                      type="button"
                      key={emoji}
                      className={`emoji-chip ${emojis.includes(emoji) ? "selected" : ""}`}
                      aria-pressed={emojis.includes(emoji)}
                      onClick={() => toggleEmoji(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>
                  Photos / collage{" "}
                  <span className="selected-label">{photos.length}/4</span>
                </legend>
                <PhotoCollage
                  photos={photos}
                  onRemove={(idx) =>
                    setPhotos((old) => old.filter((_, i) => i !== idx))
                  }
                />
                {photos.length < 4 && (
                  <>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      hidden
                      onChange={handlePhotos}
                    />
                    <button
                      type="button"
                      className="upload-button"
                      disabled={photoBusy}
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImagePlus size={18} />
                      {photoBusy
                        ? "Preparing photos…"
                        : photos.length
                          ? "Add more photos"
                          : "Add 1–4 photos for a collage"}
                    </button>
                  </>
                )}
              </fieldset>
              <p className="fine-print">
                <LockKeyhole size={15} /> Sealed until Dec 25. Your box only
                appears under {tree.name}’s tree once sent.
              </p>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button primary full"
                type="submit"
                disabled={busy || photoBusy}
              >
                {busy ? "Sending your gift…" : "Send gift"}{" "}
                <Gift {...icon} />
              </button>
              <button
                type="button"
                className="text-button"
                disabled={busy}
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} /> Change the wrapping
              </button>
            </>
          )}
        </form>
      </div>
    </Modal>
  );
}
function ShareDialog({ tree, ownerKey, onClose }) {
  const [copyStatus, setCopyStatus] = useState("");
  const publicId = useId(),
    codeId = useId(),
    privateId = useId();
  const sharing = publicLink(tree.id);
  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(`${label} copied.`);
    } catch {
      setCopyStatus("Select the value and copy it manually.");
    }
  }
  return (
    <Modal
      title="Share your Christmas tree"
      subtitle="Send this link or tree code to friends so they can leave you a gift."
      onClose={onClose}
    >
      <div className="form-stack">
        <div className="field">
          <label htmlFor={publicId}>Public invitation link</label>
          <div className="copy-field">
            <input
              id={publicId}
              readOnly
              value={sharing}
              onFocus={(e) => e.target.select()}
            />
            <button
              className="icon-button"
              aria-label="Copy public link"
              onClick={() => copy(sharing, "Invitation link")}
            >
              <Copy {...icon} />
            </button>
          </div>
        </div>
        <div className="field">
          <label htmlFor={codeId}>Tree code</label>
          <div className="copy-field">
            <input
              id={codeId}
              readOnly
              value={tree.id}
              onFocus={(e) => e.target.select()}
            />
            <button
              className="icon-button"
              aria-label="Copy tree code"
              onClick={() => copy(tree.id, "Tree code")}
            >
              <Copy {...icon} />
            </button>
          </div>
        </div>
        {tree.isOwner && ownerKey && (
          <>
            <div className="field">
              <label htmlFor={privateId}>Secret owner access code</label>
              <div className="copy-field">
                <input
                  id={privateId}
                  readOnly
                  value={ownerKey}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  className="icon-button"
                  aria-label="Copy owner access code"
                  onClick={() => copy(ownerKey, "Access code")}
                >
                  <Copy {...icon} />
                </button>
              </div>
            </div>
            <p className="fine-print">
              <LockKeyhole size={16} /> Save this secret code. Use it in “Open
              your tree” to unlock your gifts on any device.
            </p>
          </>
        )}
        <button
          className="button primary full"
          onClick={() => copy(sharing, "Invitation link")}
        >
          Copy invitation <Share2 {...icon} />
        </button>
        {copyStatus && (
          <p className="fine-print" role="status">
            {copyStatus}
          </p>
        )}
      </div>
    </Modal>
  );
}
function HelpDialog({ onClose }) {
  return (
    <Modal title="A little Christmas tradition" onClose={onClose}>
      <div className="how-list">
        <div>
          <TreePine />
          <section>
            <h3>Make your tree</h3>
            <p>Choose a look and share its invitation with friends.</p>
          </section>
        </div>
        <div>
          <Gift />
          <section>
            <h3>Collect wishes</h3>
            <p>Friends design presents and tuck their messages inside.</p>
          </section>
        </div>
        <div>
          <Mail />
          <section>
            <h3>Open on Christmas</h3>
            <p>
              Your messages are yours to read when the clock reaches Christmas
              morning.
            </p>
          </section>
        </div>
      </div>
    </Modal>
  );
}
function App() {
  const route = location.pathname.match(/^\/t\/([\w-]+)\/?$/),
    id = route?.[1] || "demo",
    home = !route;
  const [ownerKey, setOwnerKey] = useState(() =>
    home ? "" : getInitialKey(id),
  );
  const [tree, setTree] = useState(null),
    [error, setError] = useState(""),
    [modal, setModal] = useState(null),
    [toast, setToast] = useState(""),
    [paused, setPaused] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [sound, setSound] = useState(false);
  const [opened, setOpened] = useState(null);
  const stageRef = useRef(null),
    music = useRef(null),
    toastTimer = useRef(null),
    pendingAudio = useRef(false),
    userMuted = useRef(false);
  async function refresh() {
    try {
      const data = await request(`/api/trees/${id}`, { ownerKey });
      if (!home && ownerKey) {
        if (data.isOwner) {
          if (storeKey(id, ownerKey) && location.hash)
            history.replaceState(null, "", location.pathname + location.search);
        } else {
          const saved = storedKey(id);
          if (saved && saved !== ownerKey) {
            setOwnerKey(saved);
            return;
          }
        }
      }
      setTree((previous) =>
        previous &&
        JSON.stringify(previous.gifts) === JSON.stringify(data.gifts)
          ? { ...data, gifts: previous.gifts }
          : data,
      );
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 20000);
    const visibility = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [ownerKey]);
  useEffect(() => {
    let active = true;
    async function tryStart() {
      if (!active || userMuted.current || music.current || pendingAudio.current)
        return;
      pendingAudio.current = true;
      try {
        const stop = await startMusic();
        if (!active || userMuted.current) {
          stop?.();
          return;
        }
        music.current = stop;
        setSound(true);
        window.removeEventListener("pointerdown", tryStart);
        window.removeEventListener("keydown", tryStart);
      } catch {
        // Browser blocked autoplay until user interaction.
      } finally {
        pendingAudio.current = false;
      }
    }
    tryStart();
    window.addEventListener("pointerdown", tryStart, { passive: true });
    window.addEventListener("keydown", tryStart, { passive: true });
    return () => {
      active = false;
      window.removeEventListener("pointerdown", tryStart);
      window.removeEventListener("keydown", tryStart);
      clearTimeout(toastTimer.current);
      music.current?.();
      music.current = null;
    };
  }, []);
  useEffect(() => {
    document.title = home
      ? "Evergreen · A little Christmas magic"
      : tree
        ? `${tree.name}'s tree · Evergreen`
        : "Evergreen";
  }, [tree, home]);
  function announce(text) {
    clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = setTimeout(() => setToast(""), 4000);
  }
  async function toggleSound() {
    if (pendingAudio.current) return;
    if (sound) {
      userMuted.current = true;
      music.current?.();
      music.current = null;
      setSound(false);
      return;
    }
    userMuted.current = false;
    pendingAudio.current = true;
    try {
      music.current = await startMusic();
      setSound(true);
    } catch {
      announce("Sound is unavailable in this browser.");
    } finally {
      pendingAudio.current = false;
    }
  }
  function giftSent(gift) {
    setTree((previous) => ({
      ...previous,
      gifts: previous.gifts.some((item) => item.id === gift.id)
        ? previous.gifts
        : [...previous.gifts, gift],
    }));
    setModal(null);
    announce("Your wish is under the tree.");
    refresh();
  }
  const gifts = tree?.gifts || demoGifts;
  const treeStyle = {
    glaze: tree?.glaze || defaultTreeStyle.glaze,
    topper: tree?.topper || defaultTreeStyle.topper,
    lights: tree?.lights || defaultTreeStyle.lights,
    ornaments: tree?.ornaments || defaultTreeStyle.ornaments,
    floor: tree?.floor || defaultTreeStyle.floor,
  };
  const treeMissing = !home && error && !tree;
  return (
    <div className="app-shell">
      <div className="full-stage-layer" aria-label="Christmas tree scene">
        <Stage
          style={treeStyle}
          gifts={gifts}
          stageRef={stageRef}
          paused={paused || !!modal}
        />
      </div>

      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Evergreen home">
          <EvergreenLogo />
        </a>
        <nav className="header-actions">
          <button
            className="icon-minimal"
            aria-label="How it works"
            title="How it works"
            onClick={() => setModal("help")}
          >
            <CircleHelp {...icon} />
          </button>
          <button
            className="icon-minimal"
            onClick={() => stageRef.current?.replay()}
            aria-label="Replay tree animation"
            title="Replay animation"
          >
            <Sparkles {...icon} />
          </button>
          <button
            className="icon-minimal"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Turn music off" : "Turn music on"}
            title={sound ? "Sound on" : "Sound off"}
          >
            {sound ? <Volume2 {...icon} /> : <VolumeX {...icon} />}
          </button>
        </nav>
      </header>

      <main className="overlay-main">
        <section className="intro" aria-live="polite">
          {treeMissing ? (
            <>
              <h1>Tree not found.</h1>
              <p className="intro-meta">{error}</p>
              <a className="button primary" href="/">
                Go home <ArrowRight {...icon} />
              </a>
            </>
          ) : (
            <>
              {!home && tree?.isOwner && (
                <div className="owner-label">
                  <Check size={13} /> Your private tree · Code {tree.id}
                </div>
              )}
              {home ? (
                <h1>
                  Let your friends
                  <br />
                  fill your tree.
                </h1>
              ) : (
                <h1>{tree?.name || "Christmas"}’s tree</h1>
              )}
              {home ? (
                <p className="intro-meta">
                  They leave you gifts with a message, emojis, and photos
                  inside. You open them on December 25.
                </p>
              ) : (
                tree && (
                  <p className="intro-meta">
                    Made on {dateLabel(tree.createdAt)}
                  </p>
                )
              )}

              <div className="intro-divider" />

              {!home && tree && (
                <p className="gift-count-line">
                  <strong>{gifts.length}</strong>{" "}
                  {gifts.length === 1 ? "gift" : "gifts"} under the tree
                  {tree.unlocked && <span className="status-pill">Open</span>}
                </p>
              )}

              <CountdownLine
                unlockAt={tree?.unlockAt || christmas()}
                serverNow={tree?.serverNow}
                unlocked={tree?.unlocked}
                onExpire={refresh}
              />

              <div className="main-actions">
                {home ? (
                  <>
                    <button
                      className="button primary"
                      onClick={() => setModal("create")}
                    >
                      <Gift size={17} strokeWidth={1.8} /> Make my tree
                    </button>
                    <button
                      className="link-underlined"
                      onClick={() => setModal("open")}
                    >
                      Open a tree
                    </button>
                  </>
                ) : (
                  tree && (
                    <>
                      {!tree.unlocked && (
                        <button
                          className="button primary"
                          onClick={() => setModal("gift")}
                        >
                          <Gift size={17} strokeWidth={1.8} /> Leave a gift
                        </button>
                      )}
                      {tree.isOwner && tree.unlocked && gifts.length > 0 && (
                        <button
                          className="button primary"
                          onClick={() => setModal("gifts")}
                        >
                          <Mail size={17} strokeWidth={1.8} /> Open your wishes
                        </button>
                      )}
                      <div className="secondary-links">
                        <button
                          className="link-underlined"
                          onClick={() => setModal("share")}
                        >
                          Share tree
                        </button>
                        {tree.isOwner && (
                          <button
                            className="link-underlined"
                            onClick={() => setModal("customize")}
                          >
                            Customize
                          </button>
                        )}
                        <a className="link-underlined" href="/">
                          Make yours
                        </a>
                      </div>
                    </>
                  )
                )}
              </div>
              {!home && !tree && !error && (
                <p className="intro-meta">Loading your tree…</p>
              )}
            </>
          )}
        </section>

        <div className="scene-corner-controls">
          <button
            className="corner-btn"
            aria-label="Rotate tree left"
            onClick={() => stageRef.current?.rotate(-1)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            className="corner-btn"
            aria-label={paused ? "Play scene motion" : "Pause scene motion"}
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button
            className="corner-btn"
            aria-label="Rotate tree right"
            onClick={() => stageRef.current?.rotate(1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </main>
      {modal === "create" && (
        <TreeCustomizerDialog mode="create" onClose={() => setModal(null)} />
      )}
      {modal === "open" && <OpenTreeDialog onClose={() => setModal(null)} />}
      {modal === "customize" && tree?.isOwner && (
        <TreeCustomizerDialog
          mode="edit"
          initialTree={tree}
          ownerKey={ownerKey}
          onClose={() => setModal(null)}
          onSaved={(updated) => {
            setTree(updated);
            setModal(null);
            announce("Your tree look has been saved.");
          }}
        />
      )}
      {modal === "help" && <HelpDialog onClose={() => setModal(null)} />}
      {modal === "gift" && tree && (
        <GiftDialog
          tree={tree}
          onClose={() => setModal(null)}
          onSent={giftSent}
        />
      )}
      {modal === "share" && tree && (
        <ShareDialog
          tree={tree}
          ownerKey={ownerKey}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "gifts" && tree?.isOwner && tree.unlocked && (
        <Modal
          title="Your Christmas wishes"
          subtitle={`${gifts.length} ${gifts.length === 1 ? "gift" : "gifts"}, made with love.`}
          onClose={() => {
            setModal(null);
            setOpened(null);
          }}
        >
          {opened ? (
            <div className="wish">
              <button className="text-button" onClick={() => setOpened(null)}>
                <ArrowLeft size={16} /> All gifts
              </button>
              <PhotoBoothCard gift={opened} ownerKey={ownerKey} />
            </div>
          ) : (
            <div className="wish-list">
              {gifts.map((g) => (
                <button key={g.id} onClick={() => setOpened(g)}>
                  <span
                    className="wish-gift"
                    style={{ background: giftColors[g.color] }}
                  >
                    <Gift size={22} />
                  </span>
                  <span>
                    <strong>From {g.name}</strong>
                    <small>Open your wish</small>
                  </span>
                  <ChevronRight size={19} />
                </button>
              ))}
            </div>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={20} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);

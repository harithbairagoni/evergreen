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
  LockKeyhole,
  Mail,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  TreePine,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { createStage, giftColors, ribbonColors, themeColors } from "./scene.js";
import { startMusic } from "./music.js";
import "./styles.css";

const icon = { size: 19, strokeWidth: 1.7, "aria-hidden": true };
const defaultLook = {
  shape: "cube",
  color: "cranberry",
  ribbon: "gold",
  pattern: "stars",
};
const themeNames = {
  classic: "Balsam green",
  frost: "Winter frost",
  rose: "Sugar plum",
};
const colorNames = {
  cranberry: "Cranberry",
  pine: "Pine",
  cream: "Cream",
  midnight: "Midnight",
  blush: "Blush",
  gold: "Gold",
  silver: "Silver",
};
const formShapes = {
  cube: "Classic",
  tall: "Tall",
  flat: "Wide",
  round: "Round",
};
const patterns = {
  solid: "Plain",
  stars: "Stars",
  stripes: "Stripes",
  plaid: "Plaid",
};
const demoGifts = [
  {
    id: "demo-0",
    shape: "cube",
    color: "cranberry",
    ribbon: "gold",
    pattern: "stars",
  },
  {
    id: "demo-1",
    shape: "tall",
    color: "cream",
    ribbon: "pine",
    pattern: "stripes",
  },
  {
    id: "demo-2",
    shape: "flat",
    color: "pine",
    ribbon: "gold",
    pattern: "plaid",
  },
];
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
function Countdown({ unlockAt, serverNow, unlocked, onExpire }) {
  const [now, setNow] = useState(Date.now());
  const offset = useRef(0);
  useEffect(() => {
    offset.current = serverNow ? serverNow - Date.now() : 0;
  }, [serverNow]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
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
      <div className="opened">
        <Sparkles {...icon} /> Christmas is here. The wishes are ready.
      </div>
    );
  const values = timeParts(remaining);
  return (
    <div className="countdown">
      <div className="countdown-label">
        <LockKeyhole size={14} aria-hidden="true" /> Opens on Christmas{" "}
        <span>·</span> {dateLabel(unlockAt)}
      </div>
      <div className="countdown-values">
        {values.map((v, i) => (
          <div className="countdown-unit" key={i}>
            <strong>{String(v).padStart(2, "0")}</strong>
            <small>{["days", "hours", "mins"][i]}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
function Stage({
  theme,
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
    controller.current?.update({ theme, gifts, look });
  }, [theme, gifts, look]);
  useEffect(() => {
    controller.current?.setPaused(paused);
  }, [paused]);
  return (
    <div
      className={`stage-host ${preview ? "preview-stage" : ""}`}
      ref={host}
      role="img"
      aria-label={
        preview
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
      className={`modal ${wide ? "wide" : ""}`}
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
function ThemePicker({ value, onChange }) {
  return (
    <fieldset>
      <legend>Tree style</legend>
      <div className="themes">
        {Object.entries(themeNames).map(([id, label]) => (
          <button
            type="button"
            key={id}
            className={`theme-option ${value === id ? "selected" : ""}`}
            aria-pressed={value === id}
            onClick={() => onChange(id)}
          >
            <span
              className="theme-sample"
              style={{
                "--tree": themeColors[id][0],
                "--ornament": themeColors[id][2],
              }}
            >
              <TreePine size={32} strokeWidth={1.4} />
            </span>
            <span>{label}</span>
            {value === id && <Check size={15} className="option-check" />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
function CreateDialog({ onClose }) {
  const [name, setName] = useState(""),
    [theme, setTheme] = useState("classic"),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { tree, ownerKey } = await request("/api/trees", {
        method: "POST",
        data: { name, theme },
      });
      storeKey(tree.id, ownerKey);
      location.assign(`/t/${tree.id}#owner=${ownerKey}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }
  return (
    <Modal
      title="Make your tree"
      locked={saving}
      subtitle="A little corner of Christmas, just for you."
      onClose={onClose}
    >
      <form onSubmit={submit} className="form-stack">
        <label className="field">
          Your name
          <input
            autoFocus
            required
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Harith"
            autoComplete="given-name"
          />
        </label>
        <ThemePicker value={theme} onChange={setTheme} />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button primary full" disabled={saving} type="submit">
          {saving ? "Creating tree…" : "Create my tree"}{" "}
          <ArrowRight {...icon} />
        </button>
        <p className="fine-print">
          <LockKeyhole size={14} /> Your wishes are private until Christmas.
        </p>
      </form>
    </Modal>
  );
}
function ColorPicker({ label, value, choices, onChange }) {
  return (
    <fieldset>
      <legend>
        {label} <span className="selected-label">{colorNames[value]}</span>
      </legend>
      <div className="swatches">
        {Object.entries(choices).map(([id, hex]) => (
          <button
            key={id}
            type="button"
            className={`swatch ${value === id ? "selected" : ""}`}
            style={{ "--swatch": hex }}
            aria-label={colorNames[id]}
            aria-pressed={value === id}
            title={colorNames[id]}
            onClick={() => onChange(id)}
          >
            {value === id && <Check size={16} strokeWidth={2.3} />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
function GiftDialog({ tree, onClose, onSent }) {
  const [look, setLook] = useState(defaultLook),
    [step, setStep] = useState(1),
    [name, setName] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const set = (key, value) => setLook((old) => ({ ...old, [key]: value }));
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
        data: { name, message, ...look },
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
      wide
      locked={busy}
      title={step === 1 ? "Wrap a little wish" : "Write your wish"}
      subtitle={
        step === 1
          ? `A gift for ${tree.name}`
          : "Your note will stay sealed until Christmas."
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
            {colorNames[look.color]} · {patterns[look.pattern]} ·{" "}
            {colorNames[look.ribbon]} ribbon
          </div>
        </div>
        <form className="form-stack gift-form" onSubmit={submit}>
          <div className="steps" aria-label={`Step ${step} of 2`}>
            <span className={step === 1 ? "current" : "done"}>
              1. Customize
            </span>
            <span className="step-line" />
            <span className={step === 2 ? "current" : ""}>2. Message</span>
          </div>
          {step === 1 ? (
            <>
              <fieldset>
                <legend>Box shape</legend>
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
              <ColorPicker
                label="Wrapping color"
                choices={giftColors}
                value={look.color}
                onChange={(x) => set("color", x)}
              />
              <fieldset>
                <legend>Paper pattern</legend>
                <div className="option-grid">
                  {Object.entries(patterns).map(([id, label]) => (
                    <button
                      type="button"
                      key={id}
                      className={`option ${look.pattern === id ? "selected" : ""}`}
                      aria-pressed={look.pattern === id}
                      onClick={() => set("pattern", id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <ColorPicker
                label="Ribbon"
                choices={ribbonColors}
                value={look.ribbon}
                onChange={(x) => set("ribbon", x)}
              />
              <button className="button primary full" type="submit">
                Write a wish <ArrowRight {...icon} />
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
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Wishing you a little extra magic this Christmas…"
                />
                <span className="character-count">{message.length}/400</span>
              </label>
              <p className="fine-print">
                <LockKeyhole size={15} /> Only {tree.name} can read it after the
                tree opens.
              </p>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button primary full"
                type="submit"
                disabled={busy}
              >
                {busy ? "Leaving your gift…" : "Leave your gift"}{" "}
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
    privateId = useId();
  const sharing = publicLink(tree.id),
    privateLink = `${sharing}#owner=${ownerKey}`;
  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(`${label} copied.`);
    } catch {
      setCopyStatus("Select the link and copy it manually.");
    }
  }
  return (
    <Modal
      title="Share your Christmas tree"
      subtitle="Send the public link to anyone you want to invite."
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
        {tree.isOwner && ownerKey && (
          <>
            <div className="field">
              <label htmlFor={privateId}>Private owner link</label>
              <div className="copy-field">
                <input
                  id={privateId}
                  readOnly
                  value={privateLink}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  className="icon-button"
                  aria-label="Copy owner link"
                  onClick={() => copy(privateLink, "Owner link")}
                >
                  <Copy {...icon} />
                </button>
              </div>
            </div>
            <p className="fine-print">
              <LockKeyhole size={16} /> Save this private link. It lets you open
              your gifts from another device.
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
    pendingAudio = useRef(false);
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
  useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
      music.current?.();
    },
    [],
  );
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
      music.current?.();
      music.current = null;
      setSound(false);
      return;
    }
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
  const gifts = tree?.gifts || demoGifts,
    theme = tree?.theme || "classic";
  const treeMissing = !home && error && !tree;
  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Evergreen home">
          <span className="brand-icon">
            <TreePine size={25} strokeWidth={1.65} />
          </span>{" "}
          evergreen<span className="brand-period">.</span>
        </a>
        <nav className="header-actions">
          <button
            className="header-help"
            aria-label="How it works"
            onClick={() => setModal("help")}
          >
            <CircleHelp {...icon} />
            <span>How it works</span>
          </button>
          <button
            className="sound-button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Turn music off" : "Turn music on"}
          >
            {sound ? <Volume2 {...icon} /> : <VolumeX {...icon} />}
            <span>{sound ? "Sound on" : "Sound off"}</span>
          </button>
          {!home && (
            <a
              className="header-create"
              href="/"
              aria-label="Create your own tree"
            >
              <Plus {...icon} />
              <span>Make yours</span>
            </a>
          )}
        </nav>
      </header>
      <main className="main-grid">
        <section className="intro" aria-live="polite">
          {treeMissing ? (
            <>
              <h1>Tree not found.</h1>
              <p>{error}</p>
              <a className="button primary" href="/">
                Go home <ArrowRight {...icon} />
              </a>
            </>
          ) : (
            <>
              {!home && tree?.isOwner && (
                <div className="owner-label">
                  <Check size={14} /> Your private tree
                </div>
              )}
              {home ? (
                <h1>
                  A tree full of
                  <br />
                  <em>little wishes.</em>
                </h1>
              ) : (
                <h1>
                  {tree?.name || "Christmas"}’s
                  <br />
                  <em>Christmas tree.</em>
                </h1>
              )}
              <p className="intro-description">
                {home
                  ? "Create a tree, share it with your favorite people, and wake up on Christmas to a collection of heartfelt wishes."
                  : tree?.isOwner
                    ? "Share your tree with the people you love. Their little wishes will be yours to open on Christmas."
                    : `Leave a little Christmas magic for ${tree?.name || "your friend"}. Your message will stay tucked inside until Christmas morning.`}
              </p>
              {!home && tree && (
                <div className="gift-status">
                  <Gift size={18} strokeWidth={1.6} />
                  <span>
                    <strong>{gifts.length}</strong>{" "}
                    {gifts.length === 1 ? "gift" : "gifts"} under the tree
                  </span>
                  {tree.unlocked && <span className="status-pill">Open</span>}
                </div>
              )}
              <Countdown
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
                      Create my tree <ArrowRight {...icon} />
                    </button>
                    <a className="button secondary" href="/t/demo">
                      Explore a demo <ChevronRight {...icon} />
                    </a>
                  </>
                ) : (
                  tree && (
                    <>
                      {!tree.unlocked && (
                        <button
                          className="button primary"
                          onClick={() => setModal("gift")}
                        >
                          <Gift {...icon} /> Leave a gift{" "}
                          <ArrowRight {...icon} />
                        </button>
                      )}
                      <button
                        className={`button ${tree.unlocked ? "primary" : "secondary"}`}
                        onClick={() => setModal("share")}
                      >
                        <Share2 {...icon} /> Share tree
                      </button>
                      {tree.isOwner && tree.unlocked && gifts.length > 0 && (
                        <button
                          className="button primary"
                          onClick={() => setModal("gifts")}
                        >
                          <Mail {...icon} /> Open your wishes
                        </button>
                      )}
                    </>
                  )
                )}
              </div>
              {home ? (
                <p className="small-note">
                  <LockKeyhole size={14} /> Messages stay sealed until December
                  25.
                </p>
              ) : (
                tree?.isOwner && (
                  <button
                    className="text-button private-link"
                    onClick={() => setModal("share")}
                  >
                    <LockKeyhole size={14} /> Save your private owner link
                  </button>
                )
              )}
              {!home && !tree && !error && (
                <p className="small-note">Loading your tree…</p>
              )}
            </>
          )}
        </section>
        <section className="scene-panel" aria-label="Christmas tree scene">
          <div className="scene-glow" />
          <div className="scene-top">
            <div className="scene-live">
              <span className="status-indicator" />
              {home ? "The Evergreen tree" : `${tree?.name || "Your"}’s tree`}
            </div>
            <span className="scene-season">
              CHRISTMAS{" "}
              {new Date(tree?.unlockAt || christmas()).getUTCFullYear()}
            </span>
          </div>
          <Stage
            theme={theme}
            gifts={gifts}
            stageRef={stageRef}
            paused={paused || !!modal}
          />
          <div className="scene-bottom">
            <span className="drag-hint">
              <RotateCcw size={15} strokeWidth={1.7} /> Drag to rotate
            </span>
            <div className="scene-controls">
              <button
                className="icon-button"
                aria-label="Rotate tree left"
                onClick={() => stageRef.current?.rotate(-1)}
              >
                <ChevronLeft {...icon} />
              </button>
              <button
                className="icon-button"
                aria-label={paused ? "Play scene motion" : "Pause scene motion"}
                aria-pressed={paused}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? <Play {...icon} /> : <Pause {...icon} />}
              </button>
              <button
                className="icon-button"
                aria-label="Rotate tree right"
                onClick={() => stageRef.current?.rotate(1)}
              >
                <ChevronRight {...icon} />
              </button>
            </div>
          </div>
          <span className="stage-caption">
            {home
              ? "A preview of your own holiday tree"
              : gifts.length
                ? `${gifts.length > 36 ? "36 displayed · " : ""}${gifts.length} ${gifts.length === 1 ? "wish" : "wishes"}`
                : "The first wish is waiting to be left"}
          </span>
        </section>
      </main>
      <footer className="site-footer">
        <span>Trees open at midnight UTC on December 25.</span>
        <button className="text-button" onClick={() => setModal("help")}>
          How Evergreen works <ArrowRight size={14} />
        </button>
      </footer>
      {modal === "create" && <CreateDialog onClose={() => setModal(null)} />}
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
              <h3>From {opened.name}</h3>
              <p>{opened.message}</p>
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

---
title: Shareable Rich Gifts & Tree Access - Plan
type: feat
date: 2026-12-23
topic: shareable-rich-gifts
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

## Goal Capsule

- **Objective:** Anyone can create a virtual Christmas tree, share its short link or code so friends can send customized wrapped gifts containing a personal message, emoji stickers, and 1–4 photo grid collages, see each gift appear under the tree only after it is sent, and open sealed gifts on December 25 with their owner access code.
- **Means:** Build on the existing Evergreen web app and deploy against the connected Vercel and Supabase setup.
- **Product authority:** The requirements and key decisions below govern user-facing behavior. Surrounding work outside gift sharing, rich gift cards, tree/access codes, and gift wrapping polish is not active scope.
- **Open blockers:** None. Supabase project/bucket configuration details are deferred to planning.

---

## Product Contract

### Summary

Evergreen evolves into a shareable, account-free virtual Christmas tree experience backed by Vercel and Supabase. Creators receive a short 6-character tree link plus an 8-character secret owner access code (`ABCD-EFGH`) with an "Open your tree" flow. Friends customize wrapped gift boxes (4 shapes, 8 materials/patterns, 16 wrap colors, 7 ribbons) and send mini-cards combining a personal message, emoji stickers, and 1–4 uploaded photos laid out as a grid collage. Gift boxes appear under the tree only after the message is sent, stay sealed until December 25 (midnight UTC), and open only for the owner.

### Problem Frame

Today Evergreen runs as a local SQLite app that only accepts short text-only notes behind long URL-fragment owner keys. Friends cannot attach pictures, emojis, or collages, there is no short tree code or typed owner access code flow for switching devices, and the gift wrapping options are narrower than the intended experience. Moving to the connected Vercel and Supabase setup turns Evergreen into a real, shareable browser app that any friend can open from any device.

### Key Decisions

- **Unified gift mini-card** (session-settled: user-approved — chosen over separate gift types or a freeform drag-and-drop canvas): Every gift combines a personal message, emoji stickers, and 1–4 uploaded photos in a clean grid collage so senders get expressive gifts without complex editor UX. Governs R5, R6.
- **Immediate box visibility, Christmas unlock** (session-settled: user-approved — chosen over immediate owner reading or per-tree unlock picker): Sent gift boxes appear under the tree right away, while their contents stay sealed until December 25 midnight UTC. Governs R7, R8.
- **Account-free short codes** (session-settled: user-approved — chosen over URL-only keys or email/password accounts): Trees use a 6-character public tree code and an 8-character secret owner access code (`ABCD-EFGH`), plus auto-saved owner access on the creator's device. Governs R1, R2, R3.
- **Vercel and Supabase backend** (session-settled: user-directed — chosen over local-only SQLite disk storage): Uses the already-connected Vercel hosting and Supabase database/storage so shared links and uploaded gift photos work reliably from any browser. Governs R9, R10.

### Actors

- A1. **Tree owner** — creates a tree, customizes its look, shares the link or tree code, and opens sealed gifts on or after December 25 using their saved device access or access code.
- A2. **Guest / friend** — opens a shared tree link or enters the tree code, customizes a gift box, composes a message with optional emoji stickers and 1–4 photos, and submits it before unlock.

### Requirements

**Tree Creation and Access**

- R1. Each newly created tree gets a unique 6-character alphanumeric tree code for its public link and an 8-character secret owner access code formatted `XXXX-XXXX`.
- R2. The creator's browser remembers owner access automatically, and the owner can also unlock any tree from another device via an "Open your tree" dialog by pasting the link or entering the tree code plus access code.
- R3. Visiting a tree via its link or tree code without a valid owner access code opens the guest view showing the tree title, creation date, gift count, countdown to December 25, a "Leave a gift" action, and a "Make yours" link.

**Gift Wrapping Customization**

- R4. Guests customize a gift box with live 3D preview across 4 shapes (Cube, Tall, Flat, Hatbox), 8 materials/patterns (Matte, Glossy, Metallic, Holographic, Polka dots, Stripes, Tartan, Snowflakes), 16 wrapping colors, and 7 ribbon colors.

**Gift Mini-Card Content**

- R5. A gift submission requires a sender name and a personal message (up to 400 characters) and optionally includes emoji stickers and 1–4 uploaded images.
- R6. When 1–4 images are attached, the gift card displays them in an automatic responsive grid collage (1 full, 2 side-by-side, 3 asymmetric grid, 4 two-by-two grid) alongside the message and emoji stickers.

**Visibility and Unlock Rules**

- R7. A gift box appears under the owner's tree and increments the gift count only after the complete gift (wrapping, message, and any attached photos) has been successfully submitted; drafts and abandoned flows never create a box.
- R8. Public responses and pre-unlock owner responses expose gift appearance metadata only; the sender name, message, emoji stickers, and photo URLs/data are returned only to an authorized owner on or after December 25 midnight UTC.

**Persistence and Hosting**

- R9. Trees, gifts, and hashed owner access codes persist in Supabase so the app runs seamlessly on Vercel and works from any browser.
- R10. Gift photos are compressed in the browser before upload and stored in Supabase Storage with private access enforced so pre-unlock images cannot be guessed or viewed publicly.

### Key Flows

- F1. Create and return to a tree
  - **Trigger:** Owner clicks "Make my tree" or "Open your tree".
  - **Actors:** A1
  - **Steps:** Owner creates a tree with name and tree style (glaze, topper, lights, ornaments, floor). App returns the shareable link with 6-character tree code and displays the 8-character owner access code (`XXXX-XXXX`) to save. Returning via "Open your tree" accepts either the full link or the 6-character code, unlocking owner controls when the matching access code is supplied.
  - **Covered by:** R1, R2, R3, R9

- F2. Wrap and send a rich gift
  - **Trigger:** Guest clicks "Leave a gift" on a tree page before December 25.
  - **Actors:** A2
  - **Steps:** Guest picks box shape, material/pattern, color, and ribbon with live 3D preview (no box appears under the tree yet). Guest advances to the message step, enters sender name and message, optionally adds emoji stickers and 1–4 photos previewed as a grid collage, and submits. Only after the server confirms storage does the gift box appear under the tree and increment the count.
  - **Covered by:** R4, R5, R6, R7, R8, R10

- F3. Open gifts on Christmas
  - **Trigger:** Tree owner opens their tree on or after December 25 midnight UTC.
  - **Actors:** A1
  - **Steps:** Server validates owner authorization and unlock timestamp, then returns sender names, messages, emoji stickers, and signed/authorized photo access. Owner clicks each gift to reveal its formatted mini-card collage.
  - **Covered by:** R2, R8, R9, R10

### Acceptance Examples

- AE1. Draft gift does not appear
  - **Covers R7.**
  - **Given:** A guest opens "Leave a gift", chooses a Hatbox with Holographic wrap, selects 2 photos, and closes the dialog without submitting.
  - **When:** The owner or another guest reloads the tree.
  - **Then:** No new gift box appears under the tree and the gift count is unchanged.

- AE2. Sent gift appears immediately but stays sealed
  - **Covers R7, R8, R10.**
  - **Given:** It is December 23 and a guest submits a gift containing a message, emojis, and 3 photos.
  - **When:** The owner or a guest fetches the tree immediately afterward.
  - **Then:** The new wrapped box is visible under the tree and the count increments by 1, while the sender name, message, emojis, and photos remain hidden.

- AE3. Owner opens rich gift after unlock
  - **Covers R2, R6, R8, R10.**
  - **Given:** It is December 25 midnight UTC or later and the owner enters their 6-character tree code and matching 8-character access code.
  - **When:** The owner opens the submitted gift.
  - **Then:** They see the sender name, message, emoji stickers, and the 3 photos arranged in a grid collage.

- AE4. Wrong or missing access code stays in guest mode
  - **Covers R2, R3, R8.**
  - **Given:** A visitor enters a valid 6-character tree code with no access code or an incorrect access code.
  - **When:** They view the tree after December 25.
  - **Then:** They see the public guest view with wrapped boxes and counts, and cannot read messages or view photos.

### Visualizations

```mermaid
flowchart TB
  A[Guest opens tree link or enters 6-char code] --> B[Guest view: tree, count, countdown]
  B --> C[Customize box: shape, material, color, ribbon]
  C --> D[Compose card: name, message, emojis, 1-4 photos]
  D -->|Abandoned| E[No box created]
  D -->|Submitted| F[Upload photos + save gift to Supabase]
  F --> G[Box visible under tree; contents sealed]
  G -->|Dec 25 UTC + valid access code| H[Owner opens mini-card collage]
```

### Scope Boundaries

**Deferred for later**

- External anti-bot widgets (e.g., Cloudflare Turnstile).
- Account recovery emails or "Lost your access code?" reset flows.
- Freeform drag-and-drop / rotating canvas collage editing.
- Video, audio, or GIF gift attachments.

**Outside this product's identity**

- User accounts with passwords or social feeds.
- Public browsing directory of other people's trees.

### Dependencies / Assumptions

- Vercel and Supabase are already connected to the project environment.
- Photos are capped at 4 per gift and compressed client-side before upload so uploads stay fast on mobile networks.
- Existing 3D tree customization (15 glazes, 5 toppers, 3 light modes, 6 ornament styles, 5 floor styles) stays intact.

### Outstanding Questions

**Deferred to Planning**

- Exact Supabase SQL schema, private Storage bucket policy, and signed-URL TTL for post-unlock photo display.
- Exact Vercel serverless API route structure and environment variable names matching the connected project.
- Whether to migrate existing local SQLite demo/test trees or seed a fresh Supabase `demo` tree.

### Sources / Research

- Existing plan: `docs/plans/2026-12-23-1745-feat-evergreen-plan.md`
- Existing app files: `src/main.jsx`, `src/scene.js`, `server/store.mjs`, `server/http.mjs`

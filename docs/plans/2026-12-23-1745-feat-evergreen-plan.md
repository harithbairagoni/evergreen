---
title: Build Evergreen Christmas gift exchange
date: 2026-12-23
type: feat
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan
status: active
---

## Goal Capsule

Build a working, original shareable Christmas-tree experience grounded in the prior Abeto browser investigation. Evergreen opens a winter diorama where a tree owner can receive styled virtual presents containing messages, which the server releases to the owner at Christmas.

## Product Contract

- R1. Create a named tree, choose an appearance, and receive a shareable public route plus private owner access.
- R2. Show a responsive interactive 3D tree, ornaments, snow, presents, gift count and time until Christmas.
- R3. Guests can customize a gift, preview it, enter their name and up to 400 characters, then submit it.
- R4. Public responses include gift appearance metadata only. The owner can open messages after the server unlock time. Owner authorization and unlock are enforced on the server.
- R5. Persist trees and gifts across service restarts. Provide a demo and a locally runnable production build.
- R6. Add quiet Christmas-themed background music with a listener-controlled sound toggle. Apply Apple design and UI/UX Pro Max guidance to the responsive experience.

The visual design is original: midnight forest tones, soft snow, metallic ornaments, and a winter diorama. First release uses a single self-contained Node service with SQLite. Public internet deployment, account recovery services, emails and external anti-bot integrations are follow-up work.

## Planning Contract

KTD1. Use React and Three.js with Vite, plus native Node HTTP and SQLite. They are available in the local toolchain or npm cache and keep the implementation self-contained.

KTD2. Use cryptographically random tree and owner identifiers and store a hash of the owner key. Carry owner access in the URL fragment and browser storage, so the public share link contains only the tree ID. Enforce unlock in the data response, and calculate Christmas at midnight UTC for the current or upcoming season.

KTD3. Use procedural mesh geometry and original wrapping materials, with deterministic gift placement. Adapt framing and UI at narrower widths.

### High-Level Technical Design

Browser → public tree route → API → SQLite. The tree route renders public gift metadata in the Three.js canvas. The creator's private access key authorizes the owner response. Guest composer submits gift appearance and message to the API, then refreshes the scene. Until the unlock time, even the owner response omits message text. After unlock, the owner can select individual gifts and read their messages.

The gift lifecycle is draft, submitted and sealed, then available for the owner after unlock. The API creates a tree, reads tree state, and accepts gift submissions. It rejects invalid inputs, unavailable trees and submissions after unlock.

## Implementation Units

### U1. Persistent service and validation

Files: `server/store.mjs`, `server/index.mjs`, `test/store.test.mjs`, `package.json`, `.gitignore`.

Requirements: R1, R3, R4, R5. Create a SQLite store with validation, a public tree view, owner key verification, gift insertion and a configurable clock for deterministic tests. Serve JSON endpoints and production build files. Test creation, sharing, persistence, gift validation and owner-only reveal before and after unlock. Use temporary databases for tests.

### U2. Original 3D stage and interface

Files: `src/main.jsx`, `src/scene.js`, `src/styles.css`, `src/music.js`, `index.html`, `vite.config.js`.

Requirements: R1–R6. Build responsive landing and tree pages, procedural stage, tree creation and gift composer dialogs with clear states, copy share and private links, countdown and owner message opening. The stage needs pointer and touch orbit control and a deterministic gift layout. Verify desktop and narrow viewport appearance, creation and reload, customization preview, message submission and guest visibility.

### U3. Integration and launch

Files: `README.md`, `package-lock.json`.

Requirements: R5. Provide install, build, test, start instructions. Run tests and production build, then exercise the actual browser flow against the service at loopback, including a reload and public guest view. Review and simplify before local commit.

## Verification Contract

- Native `node:test` verifies SQLite persistence, validation and time-based authorization with an injected clock.
- Vite production build verifies browser integration and asset import resolution.
- Browser verification checks initial 3D rendering, responsive layout and end-to-end public/owner flows through the real HTTP API.

## Definition of Done

The app starts locally, creates and loads shareable trees, submits gifts with durable storage, protects message contents until Christmas, renders a distinct 3D environment on desktop and mobile, and passes automated and browser checks. No remote repository is configured, so this delivery is local.

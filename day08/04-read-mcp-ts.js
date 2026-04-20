// Day 8 — Annotated walkthrough of the real mcp.ts (TypeScript)
// File: C:\VSCODE\4th-devs_weeks\week1-3\mcp\files-mcp\src\core\mcp.ts
// This file is a READING GUIDE — not meant to be run.

/*
  Lines 1–6: imports
  ───────────────────
  Same as JS imports, just .ts extension files.
  TypeScript knows these will be compiled to .js before running.

  Lines 8–15: interface ServerOptions
  ─────────────────────────────────────
  An interface describes the shape of an object.

    interface ServerOptions {
      name: string;           // required
      version: string;        // required
      instructions?: string;  // optional — ? means "may be missing"
    }

  In Python terms: like a dataclass or TypedDict.
  At runtime this disappears — TypeScript only uses it for compile-time checks.

  Line 25: export function buildServer(options: ServerOptions): McpServer
  ─────────────────────────────────────────────────────────────────────────
  - `export` — same as JS, makes it importable
  - `options: ServerOptions` — the parameter MUST match the interface
  - `: McpServer` — the return type

  Line 26: const { name, version, instructions } = options;
  ──────────────────────────────────────────────────────────
  Plain JS destructuring — no TypeScript here.

  Lines 28–34: new McpServer(...)
  ────────────────────────────────
  Same pattern as the JS server.js you read.
  Notice: `instructions ?? config.INSTRUCTIONS`
  That's nullish coalescing (Day 1) — use the passed value, or fall back to config.

  Lines 37–39: register tools, prompts, resources
  ─────────────────────────────────────────────────
  Same pattern as JS: call a register function for each capability type.

  Line 41: comment about logger.setServer()
  ──────────────────────────────────────────
  A note that you must call setServer() AFTER connect().
  If you call it before, the handshake hasn't happened and it will fail.

  KEY INSIGHT:
  ─────────────
  mcp.ts and server.js do the SAME THING.
  mcp.ts just has type annotations on top.
  Reading TypeScript = reading JavaScript + ignoring the `: TypeName` parts.
*/

console.log("Reading guide — open the real file:");
console.log("C:/VSCODE/4th-devs_weeks/week1-3/mcp/files-mcp/src/core/mcp.ts");

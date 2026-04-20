// Day 8 — Annotated walkthrough of the real server.js
// File: C:\VSCODE\4th-devs_weeks\week1-3\01_03_mcp_core\src\server.js
// This file is a READING GUIDE — not meant to be run on its own.

/*
  Line 1:  #!/usr/bin/env node
  ─────────────────────────────
  "Shebang" line. Lets Linux/Mac run this file directly as a script.
  On Windows it's ignored, but harmless.

  Lines 15–19: imports
  ────────────────────
  McpServer         — the main server class from the MCP SDK
  StdioServerTransport — tells the server to talk over stdin/stdout
  tools, resources, prompts — arrays defined in the other files

  Lines 21–40: createServer()
  ────────────────────────────
  Creates a new McpServer with:
    - identity: { name, version }
    - capabilities: tells the client what this server supports

  Then loops over each array and registers them one by one:
    server.registerTool(name, config, handler)
    server.registerResource(id, uri, config, handler)
    server.registerPrompt(name, config, handler)

  Lines 42–49: main()
  ────────────────────
  Calls createServer(), then connects it to StdioServerTransport.
  After connect(), the server is live — it reads from stdin and writes to stdout.

  process.on("SIGINT", exit)  — Ctrl+C handler (Day 4 pattern)
  process.on("SIGTERM", exit) — OS kill signal handler

  Line 51: main().catch(...)
  ──────────────────────────
  If main() throws, log the error and exit with code 1 (error).

  KEY MENTAL MODEL:
  ─────────────────
  server.js is just wiring:
    1. Create the McpServer object
    2. Register capabilities (loop over arrays)
    3. Connect to transport (stdin/stdout)
    4. Handle shutdown signals

  The actual logic lives in tools.js, resources.js, prompts.js.
*/

console.log("This file is a reading guide — see the comments above.");
console.log("Open: C:/VSCODE/4th-devs_weeks/week1-3/01_03_mcp_core/src/server.js");

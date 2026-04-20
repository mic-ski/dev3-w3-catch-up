// Filename: 02-path-join.js
// Run with: node 02-path-join.js
// Shows how path.join() builds paths from __dirname safely.

import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// join() glues path segments together using the right separator for the OS.
// It handles extra slashes and dots automatically.
const configPath = join(__dirname, "..", "day01", "01-optional-chaining.js");
console.log("configPath:", configPath);
// → C:\VSCODE\dev4-w3-catch-up\day01\01-optional-chaining.js

// Without join(), you'd have to manage slashes yourself — messy and fragile.
// In the real code: join(__dirname, "server.js") finds the server next to the client.

// From 01_03_mcp_core/src/client.js:
//   const resolvedPath = serverPath || join(__dirname, "server.js");
// This finds server.js in the same folder as client.js — regardless of where
// you run the script from.

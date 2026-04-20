// Filename: 01-import-meta-url.js
// Run with: node 01-import-meta-url.js
// Shows what import.meta.url looks like and how to turn it into a usable path.

import { fileURLToPath } from "url";
import { dirname } from "path";

// In ES modules, __dirname does not exist — instead you get this:
console.log("import.meta.url:", import.meta.url);
// → file:///C:/VSCODE/dev4-w3-catch-up/day04/01-import-meta-url.js
// It's a URL string, not a plain path.

// Step 1: convert the URL to a normal file path
const __filename = fileURLToPath(import.meta.url);
console.log("__filename:", __filename);
// → C:\VSCODE\dev4-w3-catch-up\day04\01-import-meta-url.js

// Step 2: get the directory from that path
const __dirname = dirname(__filename);
console.log("__dirname:", __dirname);
// → C:\VSCODE\dev4-w3-catch-up\day04

// Now __dirname works just like it did in CommonJS (require/module.exports style).
// You'll see these exact two lines at the top of many files in week1-3.

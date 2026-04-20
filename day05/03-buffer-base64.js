// 03-buffer-base64.js — Buffer and base64 encoding
// Run with: node 03-buffer-base64.js

// A Buffer holds raw bytes (binary data).
// You need it when working with files at the binary level.

// Create a Buffer from a string (for demo — normally you get it from readFile)
const buf = Buffer.from("Hello, world!");

// The buffer contains raw bytes — not a normal JS string
console.log(buf);             // <Buffer 48 65 6c 6c 6f 2c 20 77 6f 72 6c 64 21>
console.log(typeof buf);      // object (it's a Buffer, not a string)
console.log(buf.length);      // 13 (bytes)

// Convert to a readable string
console.log(buf.toString());          // "Hello, world!"

// Convert to base64 — used to embed binary files in JSON/text
console.log(buf.toString("base64")); // "SGVsbG8sIHdvcmxkIQ=="

// Real pattern from resolver.js:
//   const buffer = await readFile(fullPath);
//   return buffer.toString("base64");
//
// readFile() returns a Buffer.
// .toString("base64") converts it so you can send it in a JSON API call.

// Round-trip: base64 → Buffer → string
const encoded = buf.toString("base64");
const decoded = Buffer.from(encoded, "base64").toString();
console.log(decoded); // "Hello, world!"

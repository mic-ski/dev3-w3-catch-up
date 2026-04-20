// 02-nullish-coalescing.js
// Run with: node 02-nullish-coalescing.js

// ?? gives a fallback ONLY when the left side is null or undefined
// (not for 0, "", or false — those are valid values)

const name = null;
const score = 0;
const label = "";

// ?? — fallback only for null/undefined
console.log(name ?? "Anonymous");   // "Anonymous"  (null triggers fallback)
console.log(score ?? 100);          // 0            (0 is a valid value, no fallback)
console.log(label ?? "untitled");   // ""           ("" is a valid value, no fallback)

// Compare with || — fallback for ANY falsy value (null, undefined, 0, "", false)
console.log(score || 100);          // 100  (0 is falsy, so fallback fires — often a bug!)
console.log(label || "untitled");   // "untitled"  ("" is falsy — maybe not what you want)

// Real-world example: reading a config value
const config = { retries: 0 };

const retries1 = config.retries ?? 3;   // 0  — correct, 0 was intentional
const retries2 = config.retries || 3;   // 3  — wrong! 0 was overwritten

console.log("?? retries:", retries1);   // 0
console.log("|| retries:", retries2);   // 3

// Combining with ?.
const settings = null;
const timeout = settings?.timeout ?? 5000;
console.log(timeout);  // 5000  (settings was null, ?. short-circuits to undefined, ?? fallback fires)

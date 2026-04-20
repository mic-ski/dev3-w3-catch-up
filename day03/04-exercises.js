// File: day03/04-exercises.js
// Run: node 04-exercises.js
// Exercises for Day 3 — try each one before reading the solution

// Helper: fake async fetch (don't change this)
function fakeGet(url, ms = 200) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (url.includes("fail")) {
        reject(new Error(`404: ${url}`));
      } else {
        resolve({ url, data: `content of ${url}` });
      }
    }, ms);
  });
}

// ─────────────────────────────────────────────
// Exercise 1
// Fetch these three URLs in parallel using Promise.all.
// Log all three results.
// ─────────────────────────────────────────────
const urls = [
  "https://example.com/a",
  "https://example.com/b",
  "https://example.com/c",
];

// Your code here...

// ─────────────────────────────────────────────
// Exercise 2
// One of these URLs will fail. Use Promise.allSettled so you still
// get the successful results. Log each result's status and value/reason.
// ─────────────────────────────────────────────
const mixedUrls = [
  "https://example.com/good1",
  "https://example.com/fail-page",
  "https://example.com/good2",
];

// Your code here...

// ─────────────────────────────────────────────
// Exercise 3
// Given this array of numbers, use .map() + Promise.all to double
// each number asynchronously (pretend doubling requires an API call).
// Log the resulting array: [2, 4, 6, 8]
// ─────────────────────────────────────────────
const numbers = [1, 2, 3, 4];

async function doubleAsync(n) {
  await new Promise((r) => setTimeout(r, 50)); // fake delay
  return n * 2;
}

// Your code here...

// ─────────────────────────────────────────────
// Exercise 4 (stretch)
// Use Promise.allSettled on these tool calls.
// For each fulfilled result log "Tool X succeeded: <output>"
// For each rejected result log "Tool X failed: <message>"
// ─────────────────────────────────────────────
async function runTool(name) {
  await new Promise((r) => setTimeout(r, 100));
  if (name === "broken_tool") throw new Error("tool crashed");
  return `output from ${name}`;
}

const tools = ["search", "broken_tool", "read_file"];

// Your code here...

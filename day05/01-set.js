// 01-set.js — Set: a collection of unique values
// Run with: node 01-set.js

// A Set stores values with NO duplicates.
// Adding the same value twice is silently ignored.

const colors = new Set();

colors.add("red");
colors.add("blue");
colors.add("red");   // duplicate — ignored

console.log(colors.size);         // 2 (not 3)
console.log(colors.has("red"));   // true
console.log(colors.has("green")); // false

colors.delete("blue");
console.log(colors.has("blue"));  // false

// You can create a Set from an array
const tags = new Set(["js", "node", "js", "async"]); // "js" appears once
console.log([...tags]); // ["js", "node", "async"]

// Real pattern from config.js:
const VALID_PROVIDERS = new Set(["openai", "openrouter"]);

function checkProvider(requested) {
  if (!VALID_PROVIDERS.has(requested)) {
    throw new Error(`Unknown provider: ${requested}`);
  }
  return "OK";
}

console.log(checkProvider("openai")); // OK
// console.log(checkProvider("fake")); // throws Error

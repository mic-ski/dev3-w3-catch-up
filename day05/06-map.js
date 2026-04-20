// 06-map.js — Map: key/value store where keys can be any type
// Run with: node 06-map.js

// A plain object only allows string keys.
// A Map allows any type as a key (objects, numbers, etc.)

const scores = new Map();

scores.set("Alice", 95);
scores.set("Bob", 87);
scores.set("Alice", 100); // overwrites previous value

console.log(scores.get("Alice")); // 100
console.log(scores.has("Bob"));   // true
console.log(scores.size);         // 2

scores.delete("Bob");
console.log(scores.has("Bob"));   // false

// Iterating
for (const [name, score] of scores) {
  console.log(`${name}: ${score}`);
}

// Map vs plain object:
// - Use a plain object when keys are fixed strings you know in advance
// - Use Map when keys are dynamic, or when you need non-string keys
// Map is less common in week1-3 — Set is used much more often

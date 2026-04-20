// 03-spread-objects.js
// Run with: node 03-spread-objects.js

// The spread operator ... "unpacks" the contents of an object or array

// --- Objects ---

const defaults = { color: "blue", size: 10, visible: true };
const overrides = { color: "red", size: 20 };

// Merge two objects into a new one
// Later keys overwrite earlier ones
const result = { ...defaults, ...overrides };
console.log(result);
// { color: "red", size: 20, visible: true }

// Add a single extra property
const withName = { ...defaults, name: "box" };
console.log(withName);
// { color: "blue", size: 10, visible: true, name: "box" }

// Original objects are NOT changed — spread creates a shallow copy
console.log(defaults);  // still { color: "blue", size: 10, visible: true }

// Common pattern: update one field without mutating the original
const user = { name: "Alice", age: 30 };
const updated = { ...user, age: 31 };
console.log(updated);   // { name: "Alice", age: 31 }
console.log(user);      // { name: "Alice", age: 30 }  — unchanged

// --- Arrays ---

const a = [1, 2, 3];
const b = [4, 5, 6];

const combined = [...a, ...b];
console.log(combined);  // [1, 2, 3, 4, 5, 6]

// Insert in the middle
const withMiddle = [...a, 99, ...b];
console.log(withMiddle);  // [1, 2, 3, 99, 4, 5, 6]

// Copy an array
const copy = [...a];
copy.push(100);
console.log(a);     // [1, 2, 3]  — original unchanged
console.log(copy);  // [1, 2, 3, 100]

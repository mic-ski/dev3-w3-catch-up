// 02-filter-find-some.js
// Run with: node 02-filter-find-some.js

const messages = [
  { role: "user",      content: "Hello"       },
  { role: "assistant", content: "Hi there"    },
  { role: "tool",      content: "file data"   },
  { role: "user",      content: "What files?" },
  { role: "tool",      content: "more data"   },
];

// -----------------------------------------------------------
// .filter(fn) — keep elements where fn returns true
// Output: new array, possibly shorter (or empty)
// -----------------------------------------------------------

const userMessages = messages.filter((msg) => msg.role === "user");
console.log(userMessages);
// [
//   { role: "user", content: "Hello" },
//   { role: "user", content: "What files?" },
// ]

const noTools = messages.filter((msg) => msg.role !== "tool");
console.log(noTools.length);   // 3

// -----------------------------------------------------------
// .find(fn) — return the FIRST element where fn returns true
// Output: one element (or undefined if nothing matches)
// -----------------------------------------------------------

const firstUser = messages.find((msg) => msg.role === "user");
console.log(firstUser);   // { role: "user", content: "Hello" }

// Real pattern from client.js in week1-3:
// const textContent = result.content.find((c) => c.type === "text");
// Finds the first content block that is plain text (vs images, etc.)

const content = [
  { type: "image", data: "..." },
  { type: "text",  text: "Here is the result." },
];
const textContent = content.find((c) => c.type === "text");
console.log(textContent?.text);   // "Here is the result."

// If nothing matches, find returns undefined
const missing = messages.find((msg) => msg.role === "system");
console.log(missing);   // undefined

// -----------------------------------------------------------
// .some(fn) — true if AT LEAST ONE element matches
// Output: boolean
// -----------------------------------------------------------

const hasToolMessage = messages.some((msg) => msg.role === "tool");
console.log(hasToolMessage);   // true

const hasSystem = messages.some((msg) => msg.role === "system");
console.log(hasSystem);        // false

// Useful for a quick yes/no check — you don't need the element itself

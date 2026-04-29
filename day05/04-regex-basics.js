// 04-regex-basics.js — regex basics: match, matchAll, capture groups
// Run with: node 04-regex-basics.js

// A regex (regular expression) is a pattern to search inside a string.
// Syntax: /pattern/flags

const str = "My name is Alice and her name is Bob";

// --- .match() — find the FIRST match (no g flag)
const first = str.match(/name is (\w+)/);
// first[0] = full match: "name is Alice"
// first[1] = capture group 1: "Alice"
console.log("match:");
console.log(first);
console.log("match first[0]:");
console.log(first[0]); // "name is Alice"
console.log("match first[1]:");
console.log(first[1]); // "Alice"

// --- .match() with g flag — returns array of full matches only (no groups)
const allMatches = str.match(/name is \w+/g);
console.log("allMatches:");
console.log(allMatches); // ["name is Alice", "name is Bob"]

// --- .matchAll() with g flag — returns ALL matches WITH capture groups
// Returns an iterator, so spread it into an array with [...]
const iter = str.matchAll(/name is (\w+)/g);
const all = [...iter];
console.log("all[0][1]:");
console.log(all[0][1]); // "Alice"  (capture group 1 of first match)
console.log("all[1][1]:");
console.log(all[1][1]); // "Bob"    (capture group 1 of second match)
console.log("all:")
console.log(all)
// each item in `all` looks like:
//   [ fullMatch, group1, group2, ..., index: N, input: "..." ]

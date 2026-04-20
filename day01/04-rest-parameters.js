// 04-rest-parameters.js
// Run with: node 04-rest-parameters.js

// Rest parameters collect the "rest" of the arguments into an array
// Syntax: ...name as the LAST parameter of a function

function sum(...numbers) {
  // numbers is a real array — [1, 2, 3] or whatever was passed
  return numbers.reduce((total, n) => total + n, 0);
}

console.log(sum(1, 2, 3));        // 6
console.log(sum(10, 20));         // 30
console.log(sum(1, 2, 3, 4, 5)); // 15

// Mix fixed params with rest
function log(level, ...messages) {
  // level = "INFO"
  // messages = ["Starting", "app", "now"]  (an array)
  console.log(`[${level}]`, messages.join(" "));
}

log("INFO", "Starting", "app", "now");    // [INFO] Starting app now
log("ERROR", "Something", "went wrong"); // [ERROR] Something went wrong

// --- Destructuring with rest ---
// You can also use ... in destructuring to grab the "rest" of an array

const [first, second, ...remaining] = [10, 20, 30, 40, 50];
console.log(first);      // 10
console.log(second);     // 20
console.log(remaining);  // [30, 40, 50]

// Same with objects — grab some keys, collect the rest
const { name, age, ...extra } = { name: "Alice", age: 30, city: "Warsaw", role: "admin" };
console.log(name);   // "Alice"
console.log(age);    // 30
console.log(extra);  // { city: "Warsaw", role: "admin" }

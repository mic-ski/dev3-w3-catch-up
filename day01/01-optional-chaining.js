// 01-optional-chaining.js
// Run with: node 01-optional-chaining.js

// Problem: accessing nested properties that might not exist
const user = {
  name: "Alice",
  address: {
    city: "Warsaw",
  },
};

// Without optional chaining — crashes if address is missing
// console.log(user.address.city);  // fine here, but...
// console.log(user.profile.bio);   // TypeError: Cannot read properties of undefined

// With optional chaining ?.
// If the left side is null or undefined, stop and return undefined (no crash)
console.log(user.address?.city);    // "Warsaw"
console.log(user.profile?.bio);     // undefined  (no crash)
console.log(user.address?.zip);     // undefined  (zip doesn't exist)

// Works on deeper chains too
const data = {};
console.log(data.a?.b?.c?.d);       // undefined  (stops at first undefined)

// Also works on method calls: obj.method?.()
const obj = {
  greet() { return "hello"; },
};
console.log(obj.greet?.());         // "hello"
console.log(obj.farewell?.());      // undefined  (method doesn't exist — no crash)

// Also works on arrays: arr?.[0]
const arr = null;
console.log(arr?.[0]);              // undefined  (no crash)

// 01-fetch-basics.js
// Runs in: Node.js 18+ (fetch is built-in)
// What this shows: how fetch() works — send a request, read the response

// fetch() sends an HTTP request and returns a Promise<Response>
// The Response object has helpers to read the body

// Simple GET request to a free public API
const response = await fetch("https://httpbin.org/get");

// response.ok is true when the status code is 200–299
// response.status is the raw number (200, 404, 500, etc.)
console.log("ok:", response.ok);         // true
console.log("status:", response.status); // 200

// response.json() reads the body and parses it as JSON
// It also returns a Promise — so we await it
const data = await response.json();

// data is now a plain JS object
console.log("url from body:", data.url);
console.log("data:", data);

// 02-fetch-post.js
// Runs in: Node.js 18+
// What this shows: how to send a POST request with a JSON body and auth header
// This is the exact same shape as the real ai.js calls

// Pretend values — this won't make a real AI call
const API_KEY = "sk-fake-key-for-demonstration";
const ENDPOINT = "https://httpbin.org/post"; // echoes back what you send

const requestBody = {
  model: "gpt-4o",
  input: [
    { role: "user", content: "Say hello" }
  ],
  max_output_tokens: 100
};

const response = await fetch(ENDPOINT, {
  method: "POST",                          // HTTP method
  headers: {
    "Content-Type": "application/json",    // tells the server: body is JSON
    Authorization: `Bearer ${API_KEY}`     // auth token — same pattern as ai.js
  },
  body: JSON.stringify(requestBody)        // object → JSON string
});

// Read and parse the response body
const data = await response.json();

// httpbin.org echoes what we sent — so data.json is our original requestBody
console.log("sent model:", data.json.model);
console.log("sent input:", data.json.input);

// Error handling pattern from ai.js:
if (!response.ok || data.error) {
  throw new Error(data?.error?.message || `API request failed (${response.status})`);
}

console.log("request succeeded");

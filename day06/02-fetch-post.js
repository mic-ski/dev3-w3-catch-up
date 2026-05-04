// 02-fetch-post.js
// Runs in: Node.js 18+
// Run with: node day06/02-fetch-post.js  (from project root — key is in system env)
// What this shows: a real AI API call — same shape as ai.js in week1-3

// OPENAI_API_KEY is already set in your system environment variables.
// No .env loading needed — process.env picks it up automatically.
const API_KEY = process.env.OPENAI_API_KEY;
const ENDPOINT = "https://api.openai.com/v1/responses";

if (!API_KEY) {
  throw new Error("OPENAI_API_KEY not set — check your system environment variables");
}

// This is the request body shape the real ai.js sends
const requestBody = {
  model: "gpt-4o-mini",                 // cheap and fast for testing
  input: [                              // array of messages — same as ai.js
    { role: "user", content: "Say hello in one sentence." }
  ],
  max_output_tokens: 50
};

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${API_KEY}` // same pattern as ai.js
  },
  body: JSON.stringify(requestBody)     // object → JSON string
});

const data = await response.json();

// Error check — same pattern as the real ai.js
if (!response.ok || data.error) {
  throw new Error(data?.error?.message || `API request failed (${response.status})`);
}

// The response can put text in two places — this is the same extractText logic from ai.js
// Format A: data.output_text  (shorthand — most common)
// Format B: data.output[n].content[n].text  (nested — used when tools are involved)
const text =
  data.output_text ??
  data.output?.find(o => o.type === "message")
    ?.content?.find(c => c.type === "output_text")
    ?.text ??
  "(no text)";

console.log("reply:", text);
console.log("input tokens:", data.usage?.input_tokens);
console.log("output tokens:", data.usage?.output_tokens);

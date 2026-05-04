// 04-ai-walkthrough.js
// Runs in: Node.js 18+
// Run with: node day06/04-ai-walkthrough.js  (from project root)
// What this shows: the real ai.js from 01_03_mcp_core, explained line by line
// This version makes a real API call so you can see it work end to end.

// ----- Config (in real code these come from config.js) -----
// OPENAI_API_KEY is set in your system environment — process.env picks it up automatically
const AI_API_KEY = process.env.OPENAI_API_KEY;
const RESPONSES_API_ENDPOINT = "https://api.openai.com/v1/responses";
const EXTRA_API_HEADERS = {}; // OpenRouter adds extra headers here; OpenAI leaves this empty

if (!AI_API_KEY) {
  throw new Error("OPENAI_API_KEY not set in system environment");
}

// ----- extractText: handles two response shapes -----
// The API can return text in two different formats depending on whether
// tools are involved — this function handles both.
const extractText = (data) => {
  // Shape A: data.output_text is a plain string (shorthand — most common)
  if (typeof data?.output_text === "string") {
    return data.output_text.trim();
  }

  // Shape B: data.output is an array — find the message item, then find the text part
  const message = data?.output?.find((o) => o?.type === "message");
  const part = message?.content?.find((c) => c?.type === "output_text");

  // ?? "" means: if part?.text is undefined or null, return empty string instead
  return part?.text?.trim() ?? "";
};

// ----- completion: the function callers use -----
// Takes: model name, input messages array, max token limit
// Returns: the assistant's reply as a plain string
const completion = async ({ model, input, max_output_tokens }) => {
  // Step 1 — send the POST request
  const response = await fetch(RESPONSES_API_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${AI_API_KEY}`,  // template literal — injects the key
      ...EXTRA_API_HEADERS                     // spread: merges any extra headers in (empty here)
    },
    body: JSON.stringify({ model, input, max_output_tokens })
    //                     ^^^ shorthand: same as { model: model, input: input, ... }
  });

  // Step 2 — parse the JSON body
  const data = await response.json();

  // Step 3 — check for errors (HTTP error OR API-level error buried in the body)
  if (!response.ok || data.error) {
    throw new Error(data?.error?.message || `API request failed (${response.status})`);
  }

  // Step 4 — extract the text and return it as a plain string
  const text = extractText(data);
  if (!text) throw new Error("Empty response");

  return text;  // caller gets back: "Hello! How can I help?"
};

// ----- Call it — this is what agent.js does -----
const reply = await completion({
  model: "gpt-4o-mini",
  input: [{ role: "user", content: "What is 2 + 2? Answer in one word." }],
  max_output_tokens: 20
});

console.log("reply:", reply);

// 04-ai-walkthrough.js
// Runs in: Node.js (annotated recreation of the real ai.js)
// What this shows: the real ai.js from 01_03_mcp_core, explained line by line
// NOTE: This won't make a real API call — set a real API key + endpoint to test

// ----- Imports (in real code these come from config.js) -----
const AI_API_KEY = process.env.OPENAI_API_KEY || "sk-fake";
const RESPONSES_API_ENDPOINT = "https://api.openai.com/v1/responses";
const EXTRA_API_HEADERS = {}; // OpenRouter adds extra headers here; OpenAI leaves this empty

// ----- extractText: handles two response shapes -----
const extractText = (data) => {
  // Shape A: data.output_text is a plain string (shorthand)
  if (typeof data?.output_text === "string") {
    return data.output_text.trim();
  }

  // Shape B: data.output is an array — find the message item, then find the text part
  const message = data?.output?.find((o) => o?.type === "message");
  const part = message?.content?.find((c) => c?.type === "output_text");

  // ?? "" means: if part?.text is undefined or null, return empty string
  return part?.text?.trim() ?? "";
};

// ----- completion: the exported function callers use -----
// Takes: model name, input messages array, max token limit
// Returns: the assistant's reply as a plain string
export const completion = async ({ model, input, max_output_tokens }) => {
  // Step 1 — send the POST request
  const response = await fetch(RESPONSES_API_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${AI_API_KEY}`,  // template literal — injects the key
      ...EXTRA_API_HEADERS                     // spread: merges any extra headers in
    },
    body: JSON.stringify({ model, input, max_output_tokens }) // object → string
    //                      ^^^ shorthand: same as model: model, input: input, etc.
  });

  // Step 2 — parse the JSON body (always do this before checking response.ok)
  const data = await response.json();

  // Step 3 — check for errors (HTTP error OR API-level error in body)
  if (!response.ok || data.error) {
    throw new Error(data?.error?.message || `API request failed (${response.status})`);
  }

  // Step 4 — extract the text and return it
  const text = extractText(data);
  if (!text) throw new Error("Empty response");

  return text;  // a plain string: "Hello! How can I help?"
};

// ----- How a caller uses this -----
/*
const reply = await completion({
  model: "gpt-4o",
  input: [{ role: "user", content: "What is 2 + 2?" }],
  max_output_tokens: 50
});
console.log(reply); // "4"
*/

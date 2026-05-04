// 03-response-shape.js
// Runs in: Node.js (no network needed — uses hardcoded mock data)
// What this shows: what a real Responses API reply looks like, and how to extract text

// --- What the API actually sends back (simplified) ---

// Shape 1: simple shorthand — output_text is a top-level string
const responseSimple = {
  output_text: "  Hello! How can I help?  ",
  usage: { input_tokens: 10, output_tokens: 8 }
};

// Shape 2: nested format — output is an array of message objects
const responseNested = {
  output: [
    {
      type: "message",
      content: [
        { type: "output_text", text: "  Hello! How can I help?  " }
      ]
    }
  ],
  usage: { input_tokens: 10, output_tokens: 8 }
};

// Shape 3: agent response with a tool call instead of text
const responseToolCall = {
  output: [
    {
      type: "function_call",
      name: "readFile",
      arguments: '{"path": "notes.txt"}',  // ← arrives as a JSON STRING, not object
      call_id: "call_abc123"
    }
  ],
  usage: { input_tokens: 20, output_tokens: 15 }
};

// Shape 4
const responseBoth = {
  output_text: "Short answer",
  output: [ { type: "message", content: [ { type: "output_text", text: "Long answer" } ] } ]
};

// --- The extractText function from ai.js ---
const extractText = (data) => {
  // Try shorthand first
  if (typeof data?.output_text === "string") {
    return data.output_text.trim();
  }
  // Fall back to nested format
  const message = data?.output?.find((o) => o?.type === "message");
  const part = message?.content?.find((c) => c?.type === "output_text");
  return part?.text?.trim() ?? "";
};

console.log("simple:", extractText(responseSimple));   // "Hello! How can I help?"
console.log("nested:", extractText(responseNested));   // "Hello! How can I help?"
console.log("tool call:", extractText(responseToolCall)); // "" (no text — it's a tool call)
console.log("tool call:", extractText(responseBoth));

// --- Accessing usage stats ---
console.log("\nusage tokens:", responseSimple.usage.input_tokens, "+", responseSimple.usage.output_tokens);

// --- Tool call: arguments must be parsed ---
const toolCall = responseToolCall.output[0];
console.log("\ntool name:", toolCall.name);
// toolCall.arguments is a string — you must JSON.parse it to use it
const args = JSON.parse(toolCall.arguments);
console.log("tool args:", args); // { path: "notes.txt" }

const extractToolCalls = (data) =>
  (data.output ?? []).filter(item => item.type === "function_call");

console.log("extractToolCalls(responseToolCall):");
console.log(extractToolCalls(responseToolCall));
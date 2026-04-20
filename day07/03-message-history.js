// 03-message-history.js
// Traces the messages array as it grows through one full loop cycle
// Run: node 03-message-history.js

function show(label, messages) {
  console.log(`\n=== ${label} ===`);
  messages.forEach((m, i) => console.log(`  [${i}]`, JSON.stringify(m)));
}

// Start: just the user message
const messages = [
  { role: "user", content: "What files are in the project?" }
];
show("After user message", messages);

// Step 1: AI responds with a tool call
// In real code this comes from: response.output
const aiOutput = [
  {
    type: "function_call",
    name: "list_files",
    arguments: '{"directory": "."}',
    call_id: "call_abc"
  }
];

// Push the AI's output items onto messages
messages.push(...aiOutput);
show("After AI tool call (messages.push(...response.output))", messages);

// Step 2: We run the tool and get a result
const toolResult = {
  type: "function_call_output",
  call_id: "call_abc",    // must match the call_id above
  output: JSON.stringify(["agent.js", "config.js", "package.json"])
};

messages.push(toolResult);
show("After tool result", messages);

// Step 3: AI gives final answer — no more tool calls
const finalOutput = [
  {
    type: "message",
    content: [{ type: "output_text", text: "The project has 3 files: agent.js, config.js, package.json." }]
  }
];

messages.push(...finalOutput);
show("After final AI answer", messages);

console.log("\n--- total messages:", messages.length, "---");

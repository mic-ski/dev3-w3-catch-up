// 03-chaining.js
// Run with: node 03-chaining.js

// You can chain array methods — the output of one becomes the input of the next.
// Each method returns a new array, so you can call another method on it.

const toolCalls = [
  { name: "read_file",  status: "done",    result: "file contents" },
  { name: "write_file", status: "pending", result: null            },
  { name: "search",     status: "done",    result: "search results"},
  { name: "delete",     status: "error",   result: null            },
];

// Step 1: keep only "done" calls
// Step 2: extract just the result string
const successfulResults = toolCalls
  .filter((call) => call.status === "done")
  .map((call) => call.result);

console.log(successfulResults);   // ["file contents", "search results"]

// You can read this as:
// "From toolCalls, keep the done ones, then get their results."

// -----------------------------------------------------------
// Chaining with more steps
// -----------------------------------------------------------

const messages = [
  { role: "user",      content: "Hello",     tokens: 5  },
  { role: "assistant", content: "Hi there",  tokens: 8  },
  { role: "tool",      content: "file data", tokens: 200},
  { role: "user",      content: "Summarize", tokens: 3  },
];

// Get token counts for user messages only
const userTokens = messages
  .filter((msg) => msg.role === "user")
  .map((msg) => msg.tokens);

console.log(userTokens);   // [5, 3]

// Sum them (reduce is another method — but you can also just use a loop)
const total = userTokens.reduce((sum, t) => sum + t, 0);
console.log(total);   // 8

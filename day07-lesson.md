# Day 7 — The Agentic Loop Pattern

**Day:** 7 of 8  
**Goal:** Understand the loop that every `agent.js` in week1-3 uses — so you can read any of them.  
**Connects to real code:** `week1-3/01_03_mcp_translator/src/agent.js` — 60 lines that power the whole translator agent. Once you understand this loop, you understand every agent in the course.

---

## 1. Key concepts

| Term | What it means |
|---|---|
| **Agent** | A model that can call tools and loop until it has enough information to answer |
| **Tool call** | The AI saying "run this function for me" — includes `name`, `arguments`, `call_id` |
| **Tool result** | Your code's reply — includes `type: "function_call_output"`, matching `call_id`, and `output` |
| **`messages`** | The growing array of everything said so far — user message, AI output, tool results |
| **`MAX_STEPS`** | A hard limit on loop iterations — prevents runaway agents |
| **`extractToolCalls`** | Filter `response.output` for items with `type: "function_call"` |
| **`JSON.parse(toolCall.arguments)`** | Arguments always arrive as a JSON string — you must parse them |
| **`JSON.stringify(result)`** | Tool output must always be sent back as a string |

---

## 2. The loop in plain English

```
1. Start with: messages = [{ role: "user", content: query }]

2. Send messages to the AI
   └─ AI replies with either:
       A) tool calls  →  run them, add results to messages, go to step 2
       B) final text  →  return it, stop
```

That's it. Every agent in week1-3 is this pattern.

---

## 3. What a tool call looks like

When the AI wants to call a tool, `response.output` contains objects like this:

```js
{
  type: "function_call",           // this item is a tool call
  name: "list_files",              // which tool to run
  arguments: '{"directory": "."}', // a JSON STRING — always parse it
  call_id: "call_abc123"           // unique ID — you must echo it back
}
```

You extract these with:
```js
const toolCalls = response.output.filter(item => item.type === "function_call");
```

The real code wraps this in `extractToolCalls(response)`.

---

## 4. What a tool result looks like

After you run the tool, you send back:

```js
{
  type: "function_call_output",  // required
  call_id: "call_abc123",        // must match the tool call's call_id exactly
  output: '["file1.js","file2.js"]' // always a STRING — use JSON.stringify()
}
```

The `call_id` is how the AI knows which result belongs to which tool call.

---

## 5. How messages grow

See `day07/03-message-history.js` for a runnable trace. Here's the shape:

```
messages = [
  { role: "user", content: "What files are in the project?" },

  // After step 1 — AI's tool call (pushed from response.output):
  { type: "function_call", name: "list_files", arguments: '{"directory":"."}', call_id: "c1" },

  // After running the tool:
  { type: "function_call_output", call_id: "c1", output: '["agent.js","config.js"]' },

  // After step 2 — AI's final answer (pushed from response.output):
  { type: "message", content: [{ type: "output_text", text: "The project has 2 files..." }] }
]
```

The AI sees the whole growing list each time — that's how it remembers what it already did.

---

## 6. Running tools in parallel

See `day07/02-run-tools-parallel.js`.

The AI can request multiple tool calls at once. Running them sequentially would be slow. The real code uses:

```js
const runTools = (mcpClient, toolCalls) =>
  Promise.all(toolCalls.map(toolCall => runTool(mcpClient, toolCall)));
```

- `.map()` — start each tool call (returns an array of Promises)  
- `Promise.all()` — wait for all of them at once  
- Result: 3 tools taking 200ms each finish in ~200ms total, not 600ms

---

## 7. Why errors don't throw

```js
try {
  const result = await callMcpTool(mcpClient, toolCall.name, args);
  return { type: "function_call_output", call_id: toolCall.call_id, output: JSON.stringify(result) };
} catch (error) {
  // Return error as a result — don't throw!
  return { type: "function_call_output", call_id: toolCall.call_id, output: JSON.stringify({ error: error.message }) };
}
```

If you threw the error, the whole agent would crash. Instead, the error is returned as a tool result so the AI can read it and decide what to do — retry, use a different tool, or give up gracefully.

---

## 8. Reading the real `agent.js`

File: `week1-3/01_03_mcp_translator/src/agent.js`  
Annotated copy: `day07/04-agent-walkthrough.js`

```js
// Line 1-3: imports
import { chat, extractToolCalls, extractText } from "./helpers/api.js";
import { callMcpTool, mcpToolsToOpenAI } from "./mcp/client.js";
```
`chat()` wraps `fetch()` to the AI API (that's your Day 6 knowledge).  
`extractToolCalls` and `extractText` are small helpers over `response.output`.

```js
// Line 7-21: runTool
const runTool = async (mcpClient, toolCall) => {
  const args = JSON.parse(toolCall.arguments);  // parse JSON string → object
  const result = await callMcpTool(mcpClient, toolCall.name, args);
  return { type: "function_call_output", call_id: toolCall.call_id, output: JSON.stringify(result) };
};
```

```js
// Line 23-24: runTools (parallel execution)
const runTools = (mcpClient, toolCalls) =>
  Promise.all(toolCalls.map(toolCall => runTool(mcpClient, toolCall)));
```

```js
// Line 36-57: the loop
for (let step = 1; step <= MAX_STEPS; step++) {
  const response = await chat({ input: messages, tools });
  const toolCalls = extractToolCalls(response);

  if (toolCalls.length === 0) {
    return { response: extractText(response), toolCalls: history };  // done
  }

  messages.push(...response.output);   // add AI's tool calls to history
  const results = await runTools(mcpClient, toolCalls);
  messages.push(...results);           // add tool results to history
}
```

---

## 9. Exercises

**Exercise 1** — Run `day07/01-loop-concept.js`. Trace what `messages` contains after each step by adding `console.log(messages)` before the `fakeAI()` call.

**Exercise 2** — In `day07/02-run-tools-parallel.js`, change the three `slowTool()` delays to 300ms, 500ms, 800ms. What total time do you expect? Run it and confirm.

**Exercise 3** — In `day07/01-loop-concept.js`, change `fakeAI` so it always returns a tool call (never a final answer). What happens? Why does `MAX_STEPS` save you?

**Exercise 4** — Look at the real `agent.js` (`week1-3/01_03_mcp_translator/src/agent.js`). Find the line where tool errors are caught and returned instead of thrown. Why is that design choice important?

---

## 10. Solutions

**Exercise 1** — You should see:
- Before step 1: `[{ role: "user", content: "..." }]`
- Before step 2: the user message + the tool call object + the tool result object

**Exercise 2** — The three tools take 300ms, 500ms, 800ms in isolation. Running in parallel means total ≈ 800ms (the slowest one), not 1600ms.

**Exercise 3** — The loop runs until `step === MAX_STEPS`, then throws `Error: Max steps (5) reached`. Without `MAX_STEPS`, the loop would run forever (infinite loop).

**Exercise 4** — Line 16-19. The reason: if `runTool` threw an error, `Promise.all` would reject, the loop would crash, and the user would get nothing. Returning the error as a result lets the AI see what went wrong and potentially recover.

---

## 11. Recap

- An agent is a `for` loop: send messages → check for tool calls → run tools → repeat
- Tool calls arrive as objects with `type: "function_call"`, `name`, `arguments` (JSON string), `call_id`
- Tool results go back as `{ type: "function_call_output", call_id, output }` — output is always a string
- The `messages` array grows each step — it's the agent's memory
- `Promise.all(toolCalls.map(...))` runs all tool calls in parallel
- Errors inside `runTool` are caught and returned as results, not thrown
- `MAX_STEPS` is the safety valve against infinite loops

---

## 12. Q&A

*Questions from this lesson will be added here.*

# Day 2 — Array methods in depth

## Day goal

Learn the array methods that appear in almost every file in `week1-3`.
After today you can read agent loops, tool converters, and config processors
without hitting an unfamiliar method name.

## How it connects to the real code

| Method | Where it appears in `week1-3` |
|---|---|
| `.map()` | `client.js` — converts MCP tools to OpenAI format |
| `.find()` | `client.js` — picks the text block out of a tool result |
| `.map()` + `Promise.all` | `agent.js` — runs all tool calls in parallel |
| `Object.entries()` | `config.js` — loops over every MCP server in the config |

---

## Key concepts

| Method | What it does | Returns |
|---|---|---|
| `.map(fn)` | transform each element | new array, same length |
| `.filter(fn)` | keep elements where `fn` is true | new array, shorter or empty |
| `.find(fn)` | first element where `fn` is true | one element, or `undefined` |
| `.some(fn)` | is there at least one match? | `true` or `false` |
| `Object.entries(obj)` | pairs of `[key, value]` | array of arrays |
| `Object.keys(obj)` | just the keys | array of strings |
| `Object.values(obj)` | just the values | array of anything |
| `Object.fromEntries(pairs)` | rebuild an object from pairs | plain object |

---

## Code examples

### `.map()` — transform every element (`day02/01-map.js`)

```js
const numbers = [1, 2, 3, 4];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);   // [2, 4, 6, 8]
```

The callback receives each element in turn.
The original array is never changed. `.map()` always returns a new array.

**Real use — reshaping tool objects:**

```js
// From: client.js in 01_03_mcp_translator/src/mcp/
const openAITools = mcpTools.map((tool) => ({
  type: "function",
  name: tool.name,
  description: tool.description,
  parameters: tool.inputSchema,
}));
```

Takes each MCP tool (one format) and returns it in the shape OpenAI expects.

---

### `.filter()`, `.find()`, `.some()` (`day02/02-filter-find-some.js`)

```js
const messages = [
  { role: "user",      content: "Hello"    },
  { role: "assistant", content: "Hi there" },
  { role: "tool",      content: "data"     },
];

// .filter — keep all user messages
const userOnly = messages.filter((msg) => msg.role === "user");
// [{ role: "user", content: "Hello" }]

// .find — get the FIRST user message
const first = messages.find((msg) => msg.role === "user");
// { role: "user", content: "Hello" }

// .some — does any message come from a tool?
const hasTool = messages.some((msg) => msg.role === "tool");
// true
```

**Real use — extracting text from a tool result:**

```js
// From: client.js in 01_03_mcp_translator/src/mcp/
const textContent = result.content.find((c) => c.type === "text");
```

A tool result can contain multiple content blocks (text, images, etc.).
`.find()` grabs the first text block. The `?.` after it guards against `undefined`.

---

### Chaining methods (`day02/03-chaining.js`)

Because `.filter()` and `.map()` both return arrays, you can call the next method
directly on the result — no intermediate variable needed.

```js
const toolCalls = [
  { name: "read_file",  status: "done",    result: "file contents"  },
  { name: "write_file", status: "pending", result: null             },
  { name: "search",     status: "done",    result: "search results" },
];

const successfulResults = toolCalls
  .filter((call) => call.status === "done")   // keep done calls
  .map((call) => call.result);                // pull out the result

console.log(successfulResults);   // ["file contents", "search results"]
```

Read it top to bottom: "from toolCalls, keep the done ones, then get their results."

---

### `Object.entries()`, `Object.keys()`, `Object.values()`, `Object.fromEntries()` (`day02/04-object-entries.js`)

Plain objects (`{ }`) don't have `.map()` or `.filter()`. These static methods
bridge the gap — turn the object into an array first, then use array methods.

```js
const scores = { alice: 90, bob: 75, carol: 88 };

Object.keys(scores)    // ["alice", "bob", "carol"]
Object.values(scores)  // [90, 75, 88]
Object.entries(scores) // [["alice", 90], ["bob", 75], ["carol", 88]]
```

**Real use — looping over MCP server config:**

```js
// From: config.js in week1-3
for (const [serverName, serverConfig] of Object.entries(config.mcpServers)) {
  // serverName is the key  e.g. "filesystem"
  // serverConfig is the value  e.g. { command: "npx", args: [...] }
}
```

**`Object.fromEntries` — rebuild after transforming:**

```js
// Double every score
const doubled = Object.fromEntries(
  Object.entries(scores).map(([name, score]) => [name, score * 2])
);
// { alice: 180, bob: 150, carol: 176 }
```

---

## Syntax notes

### Arrow function shorthand inside array methods

```js
// These two are identical
array.map(function(x) { return x * 2; });
array.map((x) => x * 2);

// If the body is a single expression, no { } or return needed
array.map((x) => x * 2);        // returns x * 2
array.map((x) => ({ id: x }));  // returns an object — needs ( ) around { }
```

The `( )` around `{ }` when returning an object are important — without them
JS thinks the `{` is the start of a function body, not an object literal.

### Destructuring in `.entries()` loops

```js
for (const [key, value] of Object.entries(obj)) { ... }
```

`[key, value]` is array destructuring — it unpacks the `[key, value]` pair
directly into two named variables. Same as Day 1 spread/rest ideas.

---

## Quick cheat sheet — which method to use?

| I want to... | Use |
|---|---|
| Transform every element | `.map()` |
| Keep only some elements | `.filter()` |
| Get one specific element | `.find()` |
| Check if any element matches | `.some()` |
| Loop over object properties | `Object.entries()` |
| Just the keys or values | `Object.keys()` / `Object.values()` |
| Rebuild object after transforming | `Object.fromEntries()` |

---

## Exercises

**Exercise 1**

Given this array:
```js
const servers = [
  { name: "filesystem", enabled: true  },
  { name: "brave",      enabled: false },
  { name: "memory",     enabled: true  },
];
```
Write one line using `.filter()` to get only the enabled servers.
Then write one more line using `.map()` to get just their names.

---

**Exercise 2**

Given:
```js
const toolResult = {
  content: [
    { type: "image", data: "abc123" },
    { type: "text",  text: "The file has 42 lines." },
    { type: "text",  text: "It was last modified today." },
  ]
};
```
Use `.find()` to get the first text block.
Then log `textContent?.text` — what prints?

---

**Exercise 3**

Given:
```js
const config = {
  brave:      { apiKey: "key1", enabled: true  },
  filesystem: { apiKey: "key2", enabled: false },
  memory:     { apiKey: "key3", enabled: true  },
};
```
Use `Object.entries()` and `.filter()` to keep only entries where `enabled` is true.
Then use `Object.fromEntries()` to turn the result back into an object.

---

**Exercise 4**

Chain `.filter()` and `.map()` in one expression:

Given:
```js
const messages = [
  { role: "tool",      content: "result A", tokens: 50  },
  { role: "user",      content: "prompt",   tokens: 10  },
  { role: "tool",      content: "result B", tokens: 80  },
  { role: "assistant", content: "answer",   tokens: 30  },
];
```
Get an array of `tokens` values for tool messages only.
Expected output: `[50, 80]`

---

## Solutions

**Exercise 1**
```js
const enabled = servers.filter((s) => s.enabled);
const names = enabled.map((s) => s.name);
// names: ["filesystem", "memory"]
```

**Exercise 2**
```js
const textContent = toolResult.content.find((c) => c.type === "text");
console.log(textContent?.text);   // "The file has 42 lines."
```
`.find()` stops at the first match, so only the first text block is returned.

**Exercise 3**
```js
const enabledConfig = Object.fromEntries(
  Object.entries(config).filter(([name, cfg]) => cfg.enabled)
);
// { brave: { apiKey: "key1", enabled: true }, memory: { apiKey: "key3", enabled: true } }
```

**Exercise 4**
```js
const toolTokens = messages
  .filter((msg) => msg.role === "tool")
  .map((msg) => msg.tokens);
// [50, 80]
```

---

## Recap

- `.map()` transforms — same length, different values. Never mutates.
- `.filter()` narrows — shorter array, same type of elements.
- `.find()` locates — one element or `undefined`. Stops at first match.
- `.some()` checks — yes/no. Stops as soon as it finds a match.
- Chain methods freely: `.filter().map()` is idiomatic JavaScript.
- `Object.entries()` unlocks object iteration; `Object.fromEntries()` closes the loop.
- These six tools cover the majority of data wrangling in `week1-3`.

---

## Q&A

*Questions from this lesson will be added here.*

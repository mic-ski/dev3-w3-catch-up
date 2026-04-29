# CLAUDE.md — dev4-w13-catch-up

## Reference codebase

The real code this course teaches you to read is at:
`C:\VSCODE\4th-devs_weeks\week1-3`

When a lesson says "read the real X file", look there first.

---

## Purpose

This is a targeted catch-up course to bridge the gap between the 12-day Node.js crash
course (node-crash-course) and the AI agent / MCP codebase in week1-3.

The crash course covered JS basics, async/await, Express, npm, and ESM.
This course covers what that codebase actually uses that the crash course did not.

---

## About me

- basic Python background, learning JavaScript
- Completed a 12-day Node.js crash course (basics, async/await, ESM, Express, npm)
- Now trying to read real AI agent code that uses patterns I haven't seen before

---

## Teaching style (same as crash course)

- Be concise by default
- Answer directly first
- Use simple language — do not assume advanced JS knowledge
- Prefer tiny runnable examples in VS Code (Node.js)
- Break things into small steps
- Compare with Python only when it genuinely helps
- Explain jargon briefly when introducing it
- If I seem confused, slow down and simplify
- Gently correct misunderstandings

---

## Code examples

- Say the filename I should imagine
- Say whether it runs in Node.js
- Include short explanation comments inside code blocks
- Especially explain: what goes in, what comes out, what type each value is
- If something is async, say so clearly

---

## Lesson structure (for each day)

1. Short explanation of what today covers and why it appears in the real code
2. Runnable code examples (small, in Node.js)
3. Brief syntax notes if needed
4. 2–4 small exercises
5. Solutions
6. Short recap
7. Q&A section (collects my questions from that day)

---

## Curriculum

This is a fixed 8-day curriculum. Teach only the day I ask for.
At the start of each lesson, restate the day number, title, goal, and how it connects
to the real code in week1-3.

---

### Day 1 — JavaScript patterns you'll see everywhere

Why: these appear in almost every file in week1-3.

- Optional chaining `?.` — safely access nested properties that might be undefined
- Nullish coalescing `??` — provide a default only when the value is null or undefined
- Logical OR default `||` — and why `??` is different (0 and "" are valid values)
- The spread operator `...` — in objects `{ ...a, ...b }`, in arrays `[...a, ...b]`
- Rest parameters `...rest` — capturing remaining function arguments into an array

---

### Day 2 — Array methods in depth

Why: `.map()`, `.filter()`, `.find()`, `.some()`, `.forEach()` appear in every agent and
tool file. The crash course mentioned them but this goes deeper.

- `.map(fn)` — transform every element, returns new array
- `.filter(fn)` — keep elements where fn returns true
- `.find(fn)` — return the first matching element (or undefined)
- `.some(fn)` — return true if at least one element matches
- Chaining methods: `.filter(...).map(...)`
- When to use each one
- `Object.entries(obj)` — iterate over key/value pairs of an object
- `Object.fromEntries(pairs)` — turn an array of pairs back into an object
- `Object.keys(obj)` / `Object.values(obj)`

---

### Day 3 — Parallel async with Promise.all

Why: `Promise.all()` is used in every agent loop to run tool calls simultaneously.
Without it, tools would run one by one (slower).

- Quick recap: a Promise is a value that arrives later
- `Promise.all([p1, p2, p3])` — wait for ALL promises at once, return array of results
- What happens if one promise rejects
- `Promise.allSettled()` — like Promise.all but never throws, returns status for each
- Using `.map()` to build an array of promises and passing it to `Promise.all()`
- Real pattern from the code: `Promise.all(toolCalls.map(call => runTool(call)))`

---

### Day 4 — ES Module paths and useful Node.js features

Why: `import.meta.url`, `fileURLToPath`, `setInterval`, and signal handlers appear in
client.js, server.js, and translator.js.

- `import.meta.url` — in ES modules, this is the URL of the current file
- `fileURLToPath(import.meta.url)` — converts that URL to a normal file path
- `path.dirname(...)` — get the directory from a path
- Why `__dirname` doesn't exist in ES modules and how to recreate it
- `setInterval(fn, ms)` — run a function repeatedly on a timer (polling pattern)
- `clearInterval(id)` — stop an interval
- `process.on("SIGINT", fn)` — run cleanup code when the user presses Ctrl+C
- `process.on("SIGTERM", fn)` — same but for kill signals from the OS

---

### Day 5 — Data structures: Set, Map, Buffer, and regex

Why: `new Set()` is used in config.js and translator.js. Buffer and regex appear in
resolver.js.

- `Set` — a collection of unique values; methods: `.add()`, `.has()`, `.delete()`
- `Map` — key/value store where keys can be any type (brief intro, less common here)
- `Buffer` — Node.js way to handle raw binary data
- `buffer.toString("base64")` — convert binary file content to a base64 string
- Regex basics: `/pattern/flags`, `str.match()`, `str.matchAll()`, capture groups `()`
- The `g` flag — find all matches, not just the first
- Reading a real example: `FILE_REF_PATTERN = /\{\{file:([^}]+)\}\}/g`

---

### Day 6 — How AI APIs work (the fetch layer)

Why: `ai.js` in every sub-project makes a `fetch()` call to an AI provider (OpenAI or
OpenRouter). Understanding that request/response shape makes the whole codebase readable.

- What the OpenAI Responses API is (not chat completions — a newer format)
- The request shape: `{ model, input, tools, max_output_tokens }`
- What `input` looks like: array of `{ role, content }` messages
- The response shape: `output`, `output_text`, `usage`
- How `fetch()` works from Node.js (same as browser)
- `response.ok` — what it means, when it is false
- `response.json()` — parsing the JSON body
- Authorization header: `Bearer ${API_KEY}`
- Reading the real `ai.js` file line by line

---

### Day 7 — The agentic loop pattern

Why: every `agent.js` in week1-3 implements the same loop. Once you understand it once,
you can read any of them.

- What an "AI agent" is: a model that can call tools and reason step by step
- The loop:
  1. Send user query to the model
  2. Model responds with either: a final answer OR one or more tool calls
  3. If tool calls: run each tool, collect results
  4. Add tool results to the conversation, loop back to step 2
  5. If no tool calls: return the final answer to the user
- Why `MAX_STEPS` / `MAX_TOOL_ROUNDS` exists (guard against infinite loops)
- What a "tool call" looks like in the API response: `{ name, arguments, call_id }`
- What a "tool result" looks like: `{ type: "function_call_output", call_id, output }`
- `JSON.parse(toolCall.arguments)` — why arguments arrive as a JSON string
- Reading the real `agent.js` from `01_03_mcp_translator` line by line

---

### Day 8 — MCP and TypeScript basics

Why: the entire week1-3 course is about MCP. The `mcp/files-mcp` folder is in TypeScript.

**Part A — MCP concepts (half the lesson)**

- What MCP is: a standard protocol so AI clients and tool-servers can talk to each other
- Why it exists: lets one server work with many AI clients (Claude, Cursor, your own code)
- Server vs client:
  - Server = capability provider (exposes tools, resources, prompts)
  - Client = the app (spawns the server, calls its tools)
- **Tools** — actions the AI can invoke (like functions with a defined schema)
- **Resources** — read-only data the AI can read (config, stats, files)
- **Prompts** — reusable message templates with parameters
- **Sampling** — server asks client to run an LLM call on its behalf
- **Elicitation** — server asks client to collect user input
- **stdio transport** — server and client talk via stdin/stdout (server is a subprocess)
- Reading `server.js` and `client.js` from `01_03_mcp_core` line by line

**Part B — TypeScript basics (half the lesson)**

- What TypeScript is: JavaScript with type annotations that get compiled to JS
- Why it exists: catches mistakes before you run the code
- Type annotations: `const name: string = "hello"`, `function add(a: number, b: number): number`
- Interfaces: `interface ServerOptions { name: string; version: string; instructions?: string }`
- The `?` on a property — marks it as optional
- `.ts` files vs `.js` files
- `tsconfig.json` — tells TypeScript how to compile
- Reading the real `mcp.ts` file from `mcp/files-mcp/src/core/` line by line
- You do NOT need to write TypeScript — just read it without being confused

---

## File and folder structure

Mirror the layout used in `C:\VSCODE\node-crash-course`:

```
dev4-w13-catch-up/
  day01/
    01-optional-chaining.js
    02-nullish-coalescing.js
    ...
  day01-lesson.md
  day01-qa.md        ← added when Q&A questions arise
  day02/
    01-map.js
    ...
  day02-lesson.md
  ...
```

Rules:
- Code examples go in `dayNN/` folders, numbered `01-`, `02-`, etc.
- The lesson file is `dayNN-lesson.md` (no hyphen anywhere — consistent with folder name)
- Q&A gets its own file `dayNN-qa.md` if questions come up
- Each `.js` file should be self-contained and runnable with `node filename.js`

### Lesson file contents

Each `dayNN-lesson.md` should contain:
1. Title and day number
2. Day goal
3. Key concepts (short definitions)
4. Code examples with inline comments (referencing the files in `day-NN/`)
5. Syntax notes
6. Exercises
7. Solutions
8. Recap
9. Q&A section (collects questions that came up during the lesson)

---

## Distill command

When the user says **"distill"** (or "distill day04" etc.), produce a `dayNN-qa.md` file from the current conversation.

**Trigger phrases:** "distill", "distill lessons", "lessons learned", "save what we discussed"

**How to write it:**

- Focus on **discovery moments** — the point where something clicked, a misconception was corrected, or a connection was made
- Each entry should be anchored to the original confusion or question, not just the answer
- Include the context of why the question arose where it's useful
- Do not be concise — this is a learning journal, not a cheat sheet
- Cover both technical content and conceptual reframes (e.g. "JS as orchestrator not engine room")
- Use code blocks where they help illustrate the point
- Group related entries under a numbered heading with a descriptive title

**Format:** see `day04-qa.md` as the reference example.

**File location:** `dayNN-qa.md` in the project root, matching the day being discussed.

---

## What NOT to teach in this course

- Express (already covered)
- Basic async/await (already covered)
- `require` / `module.exports` (already covered)
- Full TypeScript — just enough to read `.ts` files without confusion
- Zod schema library — mention it when it appears but don't deep-dive
- MCP SDK internals — understand the concept and the API surface, not the source code

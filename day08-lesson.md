# Day 8 — MCP and TypeScript Basics

**Day 8 of 8 — the final lesson**

---

## Goal

Understand what MCP is and how it works at the concept level, then learn just enough
TypeScript to read `.ts` files without being confused.

By the end you can open any file in `01_03_mcp_core` or `mcp/files-mcp` and follow what
it is doing.

---

## How it connects to the real code

- `01_03_mcp_core/src/server.js` — a JS MCP server with tools, resources, and prompts
- `01_03_mcp_core/src/client.js` — the client that spawns and connects to that server
- `mcp/files-mcp/src/core/mcp.ts` — a TypeScript MCP server, same structure as above

Once you understand the pattern once, you can read all of them.

---

## Part A — MCP concepts

### What MCP is

**MCP** (Model Context Protocol) is a standard protocol that lets AI clients and tool
servers talk to each other.

**Why it exists:** before MCP, every AI app invented its own way to call tools.
MCP standardises this so one server works with many clients — Claude Desktop, Cursor,
your own code, all using the same protocol.

---

### Server vs client

| | Role | Examples |
|---|---|---|
| **Server** | capability provider | `server.js`, `mcp.ts` |
| **Client** | host application | `client.js`, Claude Desktop |

The server is spawned as a **subprocess** by the client. They communicate via
**stdin/stdout** (the stdio transport). This is why you see `StdioServerTransport` and
`StdioClientTransport` in the code.

```
Your app (client)
  → spawns → server process
  → sends JSON over stdin →
  ← receives JSON over stdout ←
```

---

### The four capabilities

#### Tools — actions the AI can invoke

A tool is like a function the AI can call. It has:
- a **name** — `"calculate"`
- a **description** — the AI reads this to know when to use it
- an **input schema** — what arguments it expects (validated by Zod)
- a **handler** — the async function that does the work

```js
// From tools.js (simplified)
{
  name: "calculate",
  config: {
    description: "Performs basic arithmetic",
    inputSchema: {
      operation: z.enum(["add", "subtract", "multiply", "divide"]),
      a: z.number(),
      b: z.number()
    }
  },
  handler: async ({ operation, a, b }) => {
    // returns a result object
    return { content: [{ type: "text", text: String(a + b) }] };
  }
}
```

The `z.` stuff is **Zod** — a validation library. You don't need to master it.
Just read `z.string()` as "expects a string", `z.number()` as "expects a number",
`z.enum([...])` as "must be one of these values".

---

#### Resources — read-only data the AI can read

A resource is data the server exposes. Think of it like a read-only file or config value.

```js
// From resources.js (simplified)
{
  id: "project-config",
  uri: "config://project",   // custom URI — just an identifier, not a real URL
  handler: async () => ({
    contents: [{
      uri: "config://project",
      mimeType: "application/json",
      text: JSON.stringify({ name: "demo", version: "1.0.0" })
    }]
  })
}
```

The client can list resources (`listResources`) and read them (`readResource`).

---

#### Prompts — reusable message templates

A prompt is a template that generates a message array. The AI or client calls it with
parameters and gets back structured messages.

```js
// From prompts.js (simplified)
{
  name: "code-review",
  handler: async ({ code, language = "js", focus = "all" }) => ({
    messages: [{
      role: "user",
      content: { type: "text", text: `Review this ${language} code:\n${code}` }
    }]
  })
}
```

---

#### Sampling — server asks client to call an LLM

Normally the client calls the server's tools. Sampling reverses this:
the **server** asks the **client** to make an LLM call on its behalf.

In `tools.js`, the `summarize_with_confirmation` tool uses sampling:

```js
// Server asks client to summarize using the client's LLM
const result = await extra.sendRequest(samplingMessage(text, style, maxLength), samplingResponseSchema);
```

`extra.sendRequest()` is how the server sends a request back to the client.

---

#### Elicitation — server asks client for user input

Elicitation also reverses the direction. The **server** asks the **client** to collect
input from the user (e.g. show a form).

```js
// Server asks client to show a confirmation form
const confirmation = await extra.sendRequest(confirmationForm(text), elicitationResponseSchema);

if (confirmation.action !== "accept") {
  return textResult("Cancelled by user.");
}
```

Both sampling and elicitation use `extra.sendRequest()` inside a tool handler.

---

### Reading server.js line by line

Open: `C:\VSCODE\4th-devs_weeks\week1-3\01_03_mcp_core\src\server.js`

```js
// Line 15–19: imports
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { tools } from "./tools.js";
import { resources } from "./resources.js";
import { prompts } from "./prompts.js";
```

```js
// Lines 21–40: createServer()
const createServer = () => {
  const server = new McpServer(
    { name: "mcp-core-demo", version: "1.0.0" },
    { capabilities: { tools: {}, resources: {}, prompts: {} } }
    //                ↑ tells the client what this server supports
  );

  // Register each tool/resource/prompt from its array
  tools.forEach(({ name, config, handler }) =>
    server.registerTool(name, config, handler)
  );
  // same for resources and prompts...

  return server;
};
```

```js
// Lines 42–49: main()
const main = async () => {
  const server = createServer();
  await server.connect(new StdioServerTransport());
  //                    ↑ now listening on stdin, writing to stdout

  const exit = async () => { await server.close(); process.exit(0); };
  process.on("SIGINT", exit);   // Ctrl+C
  process.on("SIGTERM", exit);  // OS kill
};
```

**Mental model:**
```
server.js = wiring only
  1. create McpServer
  2. register capabilities (loop over arrays)
  3. connect to transport
  4. handle shutdown signals
The actual logic is in tools.js, resources.js, prompts.js
```

---

### Reading client.js line by line

Open: `C:\VSCODE\4th-devs_weeks\week1-3\01_03_mcp_core\src\client.js`

```js
// Creates a Client (the host side)
const client = new Client(
  { name: "mcp-core-client", version: "1.0.0" },
  {
    capabilities: {
      sampling: {},          // "I can handle LLM calls from the server"
      elicitation: { form: {} }  // "I can show forms to the user"
    }
  }
);

// Register handlers for server-initiated requests (sampling + elicitation)
client.setRequestHandler(CreateMessageRequestSchema, createSamplingHandler(model));
client.setRequestHandler(ElicitRequestSchema, createElicitationHandler({ onElicitation }));
```

```js
// Spawn the server as a subprocess and connect
const transport = new StdioClientTransport({
  command: "node",
  args: [resolvedPath],   // path to server.js
  stderr: "inherit"       // server errors show in the client's terminal
});

await client.connect(transport);
```

---

## Part B — TypeScript basics

### What TypeScript is

TypeScript = JavaScript + type annotations.

Before your code runs, TypeScript compiles the `.ts` file to a `.js` file.
Node.js only ever runs the `.js` output — it never sees `.ts`.

**Why it exists:** catches mistakes before runtime. If you pass a string where a number
is expected, TypeScript tells you during compilation, not when a user hits a bug.

**You don't need to write TypeScript.** You just need to read it.

---

### Type annotations on variables

```ts
// After the : is the type — TypeScript only, stripped at compile time
const name: string = "Alice";
const age: number = 30;
const active: boolean = true;
```

In Python terms: like type hints — `name: str = "Alice"`.

---

### Type annotations on functions

```ts
function add(a: number, b: number): number {
  return a + b;
}
// reads as: add takes two numbers, returns a number
```

Without TypeScript this is just:
```js
function add(a, b) {
  return a + b;
}
```

---

### Interfaces

An interface describes the shape of an object. It's only for TypeScript — it doesn't
exist at runtime.

```ts
interface ServerOptions {
  name: string;          // required
  version: string;       // required
  instructions?: string; // optional — the ? means "may be absent"
}
```

In Python terms: like a `TypedDict` or `dataclass`.

If a function takes a `ServerOptions`, TypeScript checks that the object has `name` and
`version`. If you forget one, it's a compile error.

---

### Reading mcp.ts line by line

Open: `C:\VSCODE\4th-devs_weeks\week1-3\mcp\files-mcp\src\core\mcp.ts`

```ts
// Lines 8–15: the interface
export interface ServerOptions {
  name: string;
  version: string;
  instructions?: string;  // ? = optional
}
```

```ts
// Line 25: function signature
export function buildServer(options: ServerOptions): McpServer {
//                          ↑ must match the interface   ↑ return type
```

```ts
// Lines 28–34: the McpServer creation
const server = new McpServer(
  { name, version },
  {
    capabilities: buildCapabilities(),
    instructions: instructions ?? config.INSTRUCTIONS,
    //            ↑ nullish coalescing (Day 1) — use passed value or config default
  },
);
```

```ts
// Lines 37–39: register everything
registerTools(server);
registerPrompts(server);
registerResources(server);
```

**Strategy for reading TypeScript:** ignore the `: TypeName` parts. The logic underneath
is plain JavaScript.

---

## Exercises

**Exercise 1**

Open `tools.js` in `01_03_mcp_core/src/`. Find the `calculate` tool.
- What is the name of the tool?
- What does the handler return for `{ operation: "multiply", a: 3, b: 4 }`?

**Exercise 2**

Open `resources.js`. There are two resources.
- Which one is static (always the same)? Which is dynamic?
- How does the dynamic one know how many requests have been made?

**Exercise 3**

Look at this TypeScript function signature:

```ts
function greet(name: string, times?: number): string
```

- What type must `name` be?
- Is `times` required or optional?
- What does the function return?

**Exercise 4**

Open `client.js`. The client declares two capabilities: `sampling` and `elicitation`.
- What does declaring `sampling` mean?
- What line spawns the server as a subprocess?

---

## Solutions

**Exercise 1**

The tool name is `"calculate"`.  
For `multiply, 3, 4`: it returns `{ content: [{ type: "text", text: "12" }] }`.

**Exercise 2**

- Static: `"project-config"` (uri: `config://project`) — the handler always returns the same hardcoded JSON.
- Dynamic: `"runtime-stats"` (uri: `data://stats`) — it uses module-level variables `startTime` and `requestCount`. `requestCount` increments on every read.

**Exercise 3**

- `name` must be a `string`
- `times` is optional (the `?`)
- Returns a `string`

**Exercise 4**

Declaring `sampling` means the client is saying: "if the server sends me a `sampling/createMessage` request, I can handle it (call an LLM and return the result)."

The server is spawned here:
```js
const transport = new StdioClientTransport({
  command: "node",
  args: [resolvedPath],   // ← spawns: node server.js
  ...
});
```

---

## Recap

| Concept | One line |
|---|---|
| MCP | Standard protocol so AI clients and servers can talk to each other |
| Server | Provides tools/resources/prompts, runs as a subprocess |
| Client | Host app, spawns the server, calls its capabilities |
| Tool | An action the AI can invoke |
| Resource | Read-only data the AI can read |
| Prompt | Reusable message template with parameters |
| Sampling | Server asks client to call an LLM |
| Elicitation | Server asks client to collect user input |
| stdio transport | Client and server communicate via stdin/stdout |
| TypeScript | JavaScript + type annotations, compiled to JS before running |
| Interface | Describes object shape — compile-time only, gone at runtime |
| `?` on a property | Marks it optional — may be absent |

**How to read TypeScript:** remove the `: TypeName` parts and the `interface` blocks.
What remains is plain JavaScript.

---

## Q&A

*(Questions from this lesson will be added here.)*

---

## Course complete

You have now covered:

| Day | Topic |
|---|---|
| 1 | Optional chaining, nullish coalescing, spread/rest |
| 2 | Array methods: map, filter, find, some, Object.entries |
| 3 | Promise.all and parallel async |
| 4 | ES module paths, setInterval, signal handlers |
| 5 | Set, Map, Buffer, regex |
| 6 | How AI APIs work (fetch layer) |
| 7 | The agentic loop pattern |
| 8 | MCP concepts + TypeScript basics |

You can now open any file in `week1-3` and follow what it is doing.

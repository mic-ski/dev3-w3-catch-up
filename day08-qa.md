# Day 08 — Q&A and Discovery Notes

---

## 1. The resource definition is server-side code, not JSON you send

Looking at this block in the lesson:

```js
{
  id: "project-config",
  uri: "config://project",
  handler: async () => ({
    contents: [{ uri: "config://project", mimeType: "application/json", text: JSON.stringify({ name: "demo", version: "1.0.0" }) }]
  })
}
```

The first instinct was: "is this JSON I send to the server, with the function definition?"

No — this is JavaScript that runs **on the server** at startup, registering what resources it can provide. JSON can't contain functions. The `handler` is a real JS function that the MCP framework calls whenever a client requests that URI. You write it once, it lives in the server file, and it fires automatically when needed.

---

## 2. MCP in week1-3 is entirely local — no network involved

The key realization: in the week1-3 code, the MCP server is not a remote service. It's a **subprocess on your own machine**. The client spawns it, and they communicate over stdin/stdout.

Nothing goes over the network. It's two processes on the same machine passing messages through pipes.

---

## 3. stdin and stdout — universal OS-level pipes

stdin/stdout are not specific to any language, shell, or OS. They're part of how every operating system handles processes:

- **stdin** — text going *in* to a program
- **stdout** — text coming *out* of a program
- **stderr** — error output (separate channel)

The terminal commands differ between Windows and Mac (`dir` vs `ls`), but stdin/stdout work the same on both. That's exactly why MCP uses them — a Python server and a JavaScript client can talk to each other because both just read/write text to the same pipes.

---

## 4. Sampling and Elicitation — why the server can't act directly

**Sampling:** The server asks the client to make an LLM call on its behalf. Use case: a translation server that has no API key of its own — it delegates the LLM call to the client, which owns the model access.

**Elicitation:** The server asks the client to collect user input. Use case: a file-deletion tool that needs a confirmation ("delete all 47 files?") before proceeding.

The reason the server can't do these things directly: **the server is a process with no UI**. It has no way to show a prompt or read keyboard input. Only the client has an interface. So the server routes those needs through the client.

---

## 5. setRequestHandler — a dispatch table, not a special construct

The line:

```js
client.setRequestHandler(CreateMessageRequestSchema, createSamplingHandler(model));
```

This looks like it might involve some "when" condition, but there's no visible `if` statement. The MCP framework handles the routing internally. `setRequestHandler` just registers a mapping: request type → handler function.

Under the hood it's likely a Map or plain object:

```js
handlers = {
  CreateMessageRequest: createSamplingHandler(model),
  SomeOtherRequest: someOtherHandler,
}
```

When a request arrives, the framework looks up the type and calls the matching function. This pattern is called a **dispatch table** or handler registry, and it's very common:

- Express routing (`app.get`, `app.post`)
- Event listeners (`addEventListener("click", fn)`)
- Redux reducers

It replaces a long `if/else if` chain with a clean lookup.

---

## 6. "Spawning a subprocess" just means starting another program

The client spawns the server like this:

```js
const transport = new StdioClientTransport({
  command: "node",
  args: [resolvedPath],
  stderr: "inherit"
});
```

"Spawning a subprocess" sounds technical but it just means: start another program from within your program. The client is doing the equivalent of `node server.js` — but from code instead of the terminal.

The client is the **main process** (you start it manually). The server is the **subprocess** (the client starts it). When the client exits, the server typically dies too.

---

## 7. Express is not a subprocess — the analogy that clarifies it

First instinct: "is this like running Express from Node, where Node is the main process and Express is the subprocess?"

No — Express is a library, not a separate process. It runs *inside* the same Node process, not alongside it.

A correct analogy: if your Express app, on startup, ran `node database-server.js` to launch a separate database process — your Express app would be the main process, and that database process would be the subprocess. That's the same relationship as MCP client and server.

---

## 8. `createServer` is called by the server itself, not by the client

The client doesn't call `createServer()` directly. It just runs `node server.js`. Node starts `server.js`, which calls `createServer()` on its own at startup. The client has no visibility into that — it just sends requests and gets responses back through the stdio pipes.

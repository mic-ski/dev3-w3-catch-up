// Day 8 — MCP concepts (plain JS illustration, no MCP SDK needed)
// This file is NOT using real MCP — it shows the concepts in plain JS
// so you can see the pattern before reading the real files.

// ── TOOL ──────────────────────────────────────────────────────────────────────
// A tool is an action the AI can call.
// It has: a name, a description, an input schema, and a handler function.

const calculateTool = {
  name: "calculate",
  description: "Performs basic arithmetic",
  inputSchema: { operation: "string", a: "number", b: "number" },
  handler: async ({ operation, a, b }) => {
    // In: arguments from the AI   Out: a result object
    const ops = { add: a + b, subtract: a - b, multiply: a * b, divide: a / b };
    return { content: [{ type: "text", text: String(ops[operation]) }] };
  }
};

// ── RESOURCE ──────────────────────────────────────────────────────────────────
// A resource is read-only data the AI can read.
// It has: an id, a URI, and a handler that returns the content.

const configResource = {
  id: "project-config",
  uri: "config://project",          // custom URI scheme — just an identifier
  handler: async () => ({
    contents: [{
      uri: "config://project",
      mimeType: "application/json",
      text: JSON.stringify({ name: "demo", version: "1.0.0" })
    }]
  })
};

// ── PROMPT ────────────────────────────────────────────────────────────────────
// A prompt is a reusable message template.
// It has: a name, parameters, and a handler that returns messages[].

const codeReviewPrompt = {
  name: "code-review",
  handler: async ({ code, language = "js" }) => ({
    messages: [{
      role: "user",
      content: { type: "text", text: `Review this ${language} code:\n${code}` }
    }]
  })
};

// ── STDIO TRANSPORT ───────────────────────────────────────────────────────────
// In real MCP: the server is a subprocess.
// The client spawns it and they talk via stdin/stdout.
// Illustrated conceptually (not real code):

/*
  CLIENT side:
    const transport = new StdioClientTransport({
      command: "node",
      args: ["./server.js"]   // spawns the server process
    });
    await client.connect(transport);

  SERVER side:
    await server.connect(new StdioServerTransport());
    // now listening on stdin, writing to stdout
*/

// ── QUICK DEMO ─────────────────────────────────────────────────────────────────
// Call the tool handler directly (no MCP needed)
const result = await calculateTool.handler({ operation: "add", a: 3, b: 4 });
console.log("Tool result:", result.content[0].text);  // → 7

const config = await configResource.handler();
console.log("Resource:", config.contents[0].text);    // → JSON string

const prompt = await codeReviewPrompt.handler({ code: "const x = 1 + 1", language: "js" });
console.log("Prompt message:", prompt.messages[0].content.text);

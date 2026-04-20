// 04-object-entries.js
// Run with: node 04-object-entries.js

// -----------------------------------------------------------
// Object.entries(obj) — gives you an array of [key, value] pairs
// Use it when you need to loop over an object's properties
// -----------------------------------------------------------

const config = {
  model:       "gpt-4o",
  temperature: 0.7,
  maxTokens:   1000,
};

// Object.entries returns: [["model","gpt-4o"], ["temperature",0.7], ["maxTokens",1000]]
for (const [key, value] of Object.entries(config)) {
  console.log(`${key}: ${value}`);
}
// model: gpt-4o
// temperature: 0.7
// maxTokens: 1000

// Real pattern from config.js in week1-3:
// for (const [serverName, serverConfig] of Object.entries(config.mcpServers)) { ... }
// Loops over each MCP server entry in the config file.

const mcpServers = {
  filesystem: { command: "npx", args: ["-y", "@modelcontextprotocol/server-filesystem"] },
  brave:      { command: "npx", args: ["-y", "@modelcontextprotocol/server-brave-search"] },
};

for (const [serverName, serverConfig] of Object.entries(mcpServers)) {
  console.log(`Starting server: ${serverName}`);
  console.log(`  Command: ${serverConfig.command} ${serverConfig.args.join(" ")}`);
}

// -----------------------------------------------------------
// Object.keys(obj) — just the keys
// Object.values(obj) — just the values
// -----------------------------------------------------------

const scores = { alice: 90, bob: 75, carol: 88 };

console.log(Object.keys(scores));    // ["alice", "bob", "carol"]
console.log(Object.values(scores));  // [90, 75, 88]

// Useful example: count how many servers are configured
console.log(Object.keys(mcpServers).length);   // 2

// -----------------------------------------------------------
// Object.fromEntries(pairs) — the reverse of Object.entries
// Takes an array of [key, value] pairs and builds an object
// -----------------------------------------------------------

const pairs = [["name", "Claude"], ["version", "3"], ["provider", "Anthropic"]];
const obj = Object.fromEntries(pairs);
console.log(obj);   // { name: "Claude", version: "3", provider: "Anthropic" }

// Common pattern: transform an object's values using .map() then reassemble
const doubled = Object.fromEntries(
  Object.entries(scores).map(([name, score]) => [name, score * 2])
);
console.log(doubled);   // { alice: 180, bob: 150, carol: 176 }

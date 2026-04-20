// 01-map.js
// Run with: node 01-map.js

// .map(fn) — transform every element, returns a NEW array
// Input:  array of anything
// Output: new array of the same length, each element transformed

const numbers = [1, 2, 3, 4];

// Double every number
const doubled = numbers.map((n) => n * 2);
console.log(doubled);         // [2, 4, 6, 8]
console.log(numbers);         // [1, 2, 3, 4]  ← original unchanged

// Extract one property from each object
const tools = [
  { name: "read_file",  type: "filesystem" },
  { name: "write_file", type: "filesystem" },
  { name: "search",     type: "web"        },
];

const names = tools.map((tool) => tool.name);
console.log(names);   // ["read_file", "write_file", "search"]

// Transform shape — real pattern from client.js in week1-3:
// mcpTools.map((tool) => ({
//   type: "function",
//   name: tool.name,
//   description: tool.description,
//   parameters: tool.inputSchema,
// }))
// Takes MCP tool objects and reshapes each one into OpenAI format.

const mcpTools = [
  { name: "list_files", description: "List files in a folder", inputSchema: {} },
  { name: "read_file",  description: "Read a file by path",    inputSchema: {} },
];

const openAITools = mcpTools.map((tool) => ({
  type: "function",
  name: tool.name,
  description: tool.description,
  parameters: tool.inputSchema,
}));

console.log(openAITools);
// [
//   { type: "function", name: "list_files", description: "...", parameters: {} },
//   { type: "function", name: "read_file",  description: "...", parameters: {} },
// ]

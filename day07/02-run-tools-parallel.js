// 02-run-tools-parallel.js
// Shows how Promise.all + .map() runs multiple tool calls at the same time
// Run: node 02-run-tools-parallel.js

// Simulates a tool that takes some time
function slowTool(name, ms) {
  return new Promise(resolve => {
    setTimeout(() => {
      console.log(`  ${name} done after ${ms}ms`);
      resolve(`result from ${name}`);
    }, ms);
  });
}

// Fake tool calls from the AI (could be any number)
const toolCalls = [
  { name: "search_web",    arguments: '{"query": "Node.js"}',  call_id: "c1" },
  { name: "read_file",     arguments: '{"path": "notes.txt"}', call_id: "c2" },
  { name: "get_weather",   arguments: '{"city": "Warsaw"}',    call_id: "c3" },
];

// Run a single tool call — returns a tool result object
async function runTool(tc) {
  const args = JSON.parse(tc.arguments); // always parse from JSON string
  const output = await slowTool(tc.name, 200);

  return {
    type: "function_call_output",
    call_id: tc.call_id,
    output: JSON.stringify(output)   // always stringify to a string
  };
}

// Run ALL tool calls in parallel (same pattern used in agent.js)
async function runTools(toolCalls) {
  return Promise.all(toolCalls.map(tc => runTool(tc)));
}

async function main() {
  console.log("Running 3 tools in parallel...");
  const start = Date.now();

  const results = await runTools(toolCalls);

  console.log(`\nAll done in ${Date.now() - start}ms (not 600ms — they ran in parallel!)`);
  console.log("\nResults:", results);
}

main();

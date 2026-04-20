// File: day03/03-map-plus-promise-all.js
// Run: node 03-map-plus-promise-all.js
// Topic: The real pattern — .map() builds the promise array, Promise.all runs them

// This is exactly what agent.js does:
//   const results = await Promise.all(toolCalls.map(call => runTool(call)))

// A fake "tool" that does some async work
async function runTool(toolCall) {
  // Simulate different tools taking different amounts of time
  const times = { search: 400, read_file: 200, calculator: 100 };
  const ms = times[toolCall.name] ?? 300;

  await new Promise((resolve) => setTimeout(resolve, ms));

  return {
    call_id: toolCall.call_id,
    output: `Result of ${toolCall.name}("${toolCall.arguments.query}")`,
  };
}

// Imagine this came back from the AI API
const toolCalls = [
  { call_id: "c1", name: "search",     arguments: { query: "weather in Paris" } },
  { call_id: "c2", name: "read_file",  arguments: { query: "notes.txt" } },
  { call_id: "c3", name: "calculator", arguments: { query: "42 * 7" } },
];

async function main() {
  console.log("Running", toolCalls.length, "tools in parallel...\n");
  const start = Date.now();

  // Step 1: .map() turns each toolCall into a Promise (starts running immediately)
  // Step 2: Promise.all waits for all of them and collects the results in order
  const results = await Promise.all(
    toolCalls.map((call) => runTool(call))
    //        ^^^                  ^^^
    //        loops over calls     each call returns a Promise
  );

  const elapsed = Date.now() - start;

  // results is an array in the same order as toolCalls
  for (const r of results) {
    console.log(`[${r.call_id}]`, r.output);
  }

  console.log(`\nTotal time: ~${elapsed}ms`);
  console.log("(The slowest tool was 400ms — they all ran at the same time)");
}

await main();

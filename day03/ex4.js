async function runTool(name) {
  await new Promise((r) => setTimeout(r, 100));
  if (name === "broken_tool") throw new Error("tool crashed");
  return `output from ${name}`;
}

const tools = ["search", "broken_tool", "read_file"];

const results = await Promise.allSettled(tools.map((name) => runTool(name)));
for (let i = 0; i < results.length; i++) {
  const r = results[i];
  if (r.status === "fulfilled") {
    console.log(`Tool ${tools[i]} succeeded:`, r.value);
  } else {
    console.log(`Tool ${tools[i]} failed:`, r.reason.message);
  }
}
// 01-loop-concept.js
// Simulates the agentic loop WITHOUT a real AI — uses fake responses
// Run: node 01-loop-concept.js

const MAX_STEPS = 5;

// Fake tool: adds two numbers
function addTool({ a, b }) {
  return a + b;
}

// Fake AI: returns a tool call on step 1, a final answer on step 2
function fakeAI(messages) {
  const isFirstCall = messages.length === 1; // only the user message

  if (isFirstCall) {
    // Pretend the AI wants to call a tool
    return {
      output: [
        {
          type: "function_call",       // this is a tool call, not a final answer
          name: "add",
          arguments: '{"a": 3, "b": 4}', // always a JSON string
          call_id: "call_001"
        }
      ],
      output_text: ""
    };
  } else {
    // After receiving the tool result, the AI gives a final answer
    return {
      output: [
        {
          type: "message",
          content: [{ type: "output_text", text: "The answer is 7." }]
        }
      ],
      output_text: "The answer is 7."
    };
  }
}

// The agentic loop
async function run(query) {
  const messages = [{ role: "user", content: query }];

  for (let step = 1; step <= MAX_STEPS; step++) {
    console.log(`\n--- Step ${step} ---`);

    const response = fakeAI(messages);

    // Find all tool calls in the response
    const toolCalls = response.output.filter(item => item.type === "function_call");

    console.log("toolCalls: ", toolCalls);
    console.log("messages1: ", messages);

    if (toolCalls.length === 0) {
      // No tool calls = final answer
      console.log("Final answer:", response.output_text);
      return response.output_text;
    }

    // Add the AI's output (the tool calls) to the message history
    messages.push(...response.output);
    console.log("messages2: ", messages);

    // Run each tool and collect results
    for (const tc of toolCalls) {
      console.log(`Calling tool: ${tc.name} with`, tc.arguments);

      const args = JSON.parse(tc.arguments);  // arguments is always a JSON string
      const result = addTool(args);           // run the actual tool
      const output = JSON.stringify(result);  // convert result back to string

      // Add the tool result to messages
      messages.push({
        type: "function_call_output",
        call_id: tc.call_id,   // must match the call_id from the tool call
        output               // always a string
      });


      console.log("messages3: ", messages);
      console.log(`Tool result: ${output}`);
    }
  }

  throw new Error(`Max steps (${MAX_STEPS}) reached`);
}

run("What is 3 + 4?");

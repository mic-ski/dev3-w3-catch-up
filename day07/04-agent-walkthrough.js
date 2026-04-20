// 04-agent-walkthrough.js
// Line-by-line replica of the real agent.js from 01_03_mcp_translator
// with comments explaining every decision.
// This file does NOT run (no real AI / MCP) — it's for reading.

// ─── Imports ────────────────────────────────────────────────────────────────
// chat()            → POST to Responses API, return parsed response
// extractToolCalls  → filter response.output for type:"function_call" items
// extractText       → pull output_text (the assistant's final reply)
import { chat, extractToolCalls, extractText } from "./helpers/api.js";

// callMcpTool     → call a tool on the MCP server subprocess
// mcpToolsToOpenAI → convert MCP tool schemas to the shape OpenAI expects
import { callMcpTool, mcpToolsToOpenAI } from "./mcp/client.js";

// ─── Constants ──────────────────────────────────────────────────────────────
const MAX_STEPS = 80; // safety cap — prevents infinite loops

// ─── runTool ────────────────────────────────────────────────────────────────
// Runs a single tool call.
// Returns a tool result object the AI can read in the next step.
const runTool = async (mcpClient, toolCall) => {
  const args = JSON.parse(toolCall.arguments); // arguments always arrives as JSON string

  try {
    const result = await callMcpTool(mcpClient, toolCall.name, args);
    const output = JSON.stringify(result); // output must always be a string

    return {
      type: "function_call_output", // required field — tells the API this is a tool result
      call_id: toolCall.call_id,    // must match the tool call's call_id exactly
      output                        // the result, as a JSON string
    };
  } catch (error) {
    // Even errors are returned as a result — not thrown —
    // so the AI can read the error message and decide what to do next.
    return {
      type: "function_call_output",
      call_id: toolCall.call_id,
      output: JSON.stringify({ error: error.message })
    };
  }
};

// ─── runTools ───────────────────────────────────────────────────────────────
// Runs ALL tool calls in parallel.
// .map() builds an array of Promises, Promise.all() waits for all of them.
const runTools = (mcpClient, toolCalls) =>
  Promise.all(toolCalls.map(toolCall => runTool(mcpClient, toolCall)));

// ─── run ────────────────────────────────────────────────────────────────────
// The agentic loop.
export const run = async (query, { mcpClient, mcpTools }) => {
  // Convert MCP tool definitions to the shape the AI API expects
  const tools = mcpToolsToOpenAI(mcpTools);

  // messages is the full conversation so far (grows each step)
  const messages = [{ role: "user", content: query }];

  // history tracks which tools were called (for logging/debugging)
  const history = [];

  for (let step = 1; step <= MAX_STEPS; step++) {
    // Send the current messages to the AI
    const response = await chat({ input: messages, tools });

    // Check if the AI wants to call any tools
    const toolCalls = extractToolCalls(response);
    // extractToolCalls filters response.output for items with type:"function_call"

    if (toolCalls.length === 0) {
      // No tool calls → the AI is done, return the final text
      const text = extractText(response) ?? "No response";
      return { response: text, toolCalls: history };
    }

    // Add the AI's output (tool call objects) to the conversation
    // so the AI can see its own previous actions in the next step
    messages.push(...response.output);

    // Record tool names for the history log
    for (const tc of toolCalls) {
      history.push({ name: tc.name, arguments: JSON.parse(tc.arguments) });
    }

    // Run all tools in parallel and add results to messages
    const results = await runTools(mcpClient, toolCalls);
    messages.push(...results);

    // Loop back: send messages (now including tool results) to the AI again
  }

  throw new Error(`Max steps (${MAX_STEPS}) reached`);
};

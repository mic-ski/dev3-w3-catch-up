# Day 6 — How AI APIs Work (the fetch layer)

**Goal:** Understand how `ai.js` sends a request to an AI provider and reads the reply — so the whole codebase becomes readable.

**Connects to real code:** Every sub-project in `week1-3` has an `ai.js`. It always does the same thing: build a JSON body, `POST` it to an endpoint, parse the JSON response, extract text (or tool calls). Once you understand one `ai.js`, you understand them all.

---

## 1. Key concepts

| Term | What it means |
|---|---|
| **Responses API** | OpenAI's newer API format (different from the older Chat Completions) |
| **`fetch(url, options)`** | Built-in function to make HTTP requests — same in browser and Node.js 18+ |
| **`response.ok`** | `true` if HTTP status is 200–299; `false` for 4xx/5xx errors |
| **`response.json()`** | Reads the response body and parses it as JSON — returns a Promise |
| **`Authorization: Bearer TOKEN`** | How AI APIs authenticate you — the API key goes in this header |
| **`JSON.stringify(obj)`** | Converts a JS object → a JSON string (for the request body) |
| **`output_text`** | Shorthand field in the response that holds the assistant's reply |

---

## 2. How `fetch()` works

See `day06/01-fetch-basics.js`

```js
const response = await fetch("https://example.com/api");

console.log(response.ok);     // true if 200-299
console.log(response.status); // 200, 404, 500, etc.

const data = await response.json(); // parses JSON body → JS object
```

Two awaits — one for the HTTP response arriving, one for the body being read.

---

## 3. Sending a POST request (the AI call shape)

See `day06/02-fetch-post.js` — this makes a **real API call** to OpenRouter.

Run it from the project root:
```
node day06/02-fetch-post.js
```

`OPENAI_API_KEY` is already set in your system environment variables, so Node picks it up automatically via `process.env`. No `.env` file needed for this example.

Key shape — identical to the real `ai.js`:
```js
const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${API_KEY}`   // API key from .env
  },
  body: JSON.stringify({ model, input, max_output_tokens })
});

const data = await response.json();

if (!response.ok || data.error) {
  throw new Error(data?.error?.message || `API failed (${response.status})`);
}
```

**Why check both `!response.ok` AND `data.error`?**
Some API providers return HTTP 200 but put an error object in the JSON body. Checking both catches everything.

---

## 4. The request shape

What you send to the Responses API:

```js
{
  model: "gpt-4o",                        // which model to use
  input: [                                // conversation history
    { role: "user", content: "Hello" }
  ],
  max_output_tokens: 1000,               // cap on reply length
  tools: [ ... ]                         // optional: functions the model can call
}
```

`input` is an array of messages — each has a `role` (`"user"` or `"assistant"`) and `content` (the text).

---

## 5. The response shape

See `day06/03-response-shape.js`

The API can reply in two formats:

**Format A — shorthand (simple text reply):**
```js
{
  output_text: "Hello! How can I help?",
  usage: { input_tokens: 10, output_tokens: 8 }
}
```

**Format B — nested (tool calls or structured output):**
```js
{
  output: [
    {
      type: "message",
      content: [
        { type: "output_text", text: "Hello! How can I help?" }
      ]
    }
  ],
  usage: { input_tokens: 10, output_tokens: 8 }
}
```

**Format C — tool call (no text):**
```js
{
  output: [
    {
      type: "function_call",
      name: "readFile",
      arguments: '{"path": "notes.txt"}',  // ← a JSON STRING
      call_id: "call_abc123"
    }
  ]
}
```

Important: `arguments` arrives as a **string**. You must `JSON.parse()` it to use it as an object. This is why `agent.js` always does `JSON.parse(toolCall.arguments)`.

---

## 6. The `extractText` helper

This function handles both Format A and B:

```js
const extractText = (data) => {
  if (typeof data?.output_text === "string") {
    return data.output_text.trim();          // Format A
  }
  const message = data?.output?.find(o => o?.type === "message");
  const part = message?.content?.find(c => c?.type === "output_text");
  return part?.text?.trim() ?? "";           // Format B, or "" if none
};
```

---

## 7. Reading the real `ai.js` line by line

See `day06/04-ai-walkthrough.js` — it's the real `01_03_mcp_core/src/ai.js` with every line annotated, and it makes a real API call.

Run it from the project root:
```
node day06/04-ai-walkthrough.js
```

The real file is at: `C:\VSCODE\4th-devs_weeks\week1-3\01_03_mcp_core\src\ai.js`

Key things to notice:

**`...EXTRA_API_HEADERS`** — spreads in any provider-specific headers. For OpenAI this object is empty so nothing is added. For OpenRouter it adds headers like `HTTP-Referer`. The spread means the `completion` function doesn't need to know which provider it's talking to.

**`{ model, input, max_output_tokens }` in `JSON.stringify(...)`** — shorthand property names. Same as writing `{ model: model, input: input, max_output_tokens: max_output_tokens }`.

**The function returns a plain string** — the caller gets back `"Four."`, not the raw API response object. All the parsing is hidden inside. This is what makes `agent.js` clean — it just calls `completion(...)` and gets text back.

The `upload_mcp` version (`ai.js` at `01_03_upload_mcp/src/ai.js`) is more advanced — it returns the full `data` object (not just text) and also exports `extractToolCalls` and `extractText` separately, because the agent loop needs to inspect tool calls directly.

---

## 8. Syntax notes

**Template literal in a header:**
```js
Authorization: `Bearer ${API_KEY}`
// Result: "Bearer sk-abc123..."
// The backtick string lets you embed variables with ${}
```

**Shorthand property names:**
```js
const model = "gpt-4o";
const input = [...];

// These two are identical:
JSON.stringify({ model: model, input: input })
JSON.stringify({ model, input })              // shorthand
```

**`response.ok` vs `response.status`:**
```js
response.ok     // boolean: true for 200-299, false otherwise
response.status // number: the actual code (200, 401, 429, 500, ...)
```

---

## 9. Exercises

**Exercise 1** — Run `day06/01-fetch-basics.js`. What does `response.ok` print? What is `data.url`?

**Exercise 2** — Run `day06/02-fetch-post.js` (make sure your `.env` is in the project root). What does the model reply? What are the `input_tokens` and `output_tokens` counts? Change the `content` message and run it again.

**Exercise 3** — In `day06/03-response-shape.js`, add a fourth mock response object:
```js
const responseBoth = {
  output_text: "Short answer",
  output: [ { type: "message", content: [ { type: "output_text", text: "Long answer" } ] } ]
};
```
What does `extractText(responseBoth)` return? Why? (Hint: look at the `if` order.)

**Exercise 4** — Write a small function `extractToolCalls(data)` that returns an array of all items in `data.output` where `type === "function_call"`. Test it against `responseToolCall` from the file. (Hint: use `.filter()`.)

---

## 10. Solutions

**Exercise 1:** `response.ok` prints `true`. `data.url` is `"https://httpbin.org/get"` — the URL you requested.

**Exercise 2:** The model replies with something like `"Hello! How can I help you today?"`. Token counts are small (around 10–15 input, 10–20 output) for a short message. Changing the prompt changes the reply — you're making a live AI call.

**Exercise 3:** `extractText(responseBoth)` returns `"Short answer"`. The function checks `output_text` first — if it exists, it returns immediately without looking at `output`.

**Exercise 4:**
```js
const extractToolCalls = (data) =>
  (data.output ?? []).filter(item => item.type === "function_call");

console.log(extractToolCalls(responseToolCall));
// [ { type: "function_call", name: "readFile", arguments: '...', call_id: "..." } ]
```
This is exactly the function exported from `01_03_upload_mcp/src/ai.js`.

---

## 11. Recap

- `fetch()` sends HTTP requests. Two awaits: one for headers, one for the body.
- `response.ok` is a quick boolean check. Always also check `data.error` for API-level errors.
- The Responses API request needs: `model`, `input` (array of messages), and optionally `tools` and `max_output_tokens`.
- The response gives you text in `output_text` (shorthand) or `output[].content[].text` (nested).
- Tool call `arguments` arrive as a JSON **string** — always `JSON.parse()` them.
- `ai.js` is a thin wrapper: it takes a few params, calls the API, returns either plain text or the full response object.

---

## 12. Q&A

*(Questions from this lesson will be added here.)*

# Day 3 — Parallel async with `Promise.all`

**Goal:** Run multiple async operations at the same time instead of one-by-one.
This is the exact pattern used in every `agent.js` in week1-3.

---

## Connection to the real code

In `agent.js` (e.g. `01_03_mcp_translator`):

```js
const results = await Promise.all(toolCalls.map(call => runTool(call)));
```

When the AI responds with three tool calls, this fires all three *simultaneously* and
waits for all three to finish. Without `Promise.all` they'd run one after another — much slower.

---

## Key concepts

| Concept | What it does |
|---|---|
| `Promise.all([p1, p2])` | Wait for ALL to succeed. Returns array of results. Fails fast if any rejects. |
| `Promise.allSettled([p1, p2])` | Wait for ALL, whether success or failure. Never throws. Returns status objects. |
| `.map(fn)` + `Promise.all` | The real pattern — `.map` builds the promise array, `Promise.all` awaits it. |

---

## Example 1 — Sequential vs parallel (`01-promise-all-basics.js`)

```js
// Sequential — each awaits before the next starts: ~900ms total
const a = await delay("task-A", 300);
const b = await delay("task-B", 300);
const c = await delay("task-C", 300);

// Parallel — all start at the same time: ~300ms total
const [a, b, c] = await Promise.all([
  delay("task-A", 300),
  delay("task-B", 300),
  delay("task-C", 300),
]);
```

**Array destructuring** `const [a, b, c] = ...` unpacks the array into variables.
The order matches the order you passed the promises in.

---

## Example 2 — What if one fails? (`02-promise-all-rejection.js`)

```js
// Promise.all — if ANY fails, the whole thing throws immediately
try {
  const results = await Promise.all([goodTask(), failTask(), goodTask()]);
} catch (err) {
  console.log("Caught:", err.message); // you only get the error, not the successes
}

// Promise.allSettled — never throws, you get everything
const results = await Promise.allSettled([goodTask(), failTask(), goodTask()]);
for (const r of results) {
  if (r.status === "fulfilled") console.log("OK:", r.value);
  else console.log("FAIL:", r.reason.message);
}
```

**When to use which:**
- Use `Promise.all` when all results are required and one failure should stop everything.
- Use `Promise.allSettled` when you want to process whatever succeeded.

---

## Example 3 — The real agent pattern (`03-map-plus-promise-all.js`)

```js
const toolCalls = [
  { call_id: "c1", name: "search",     arguments: { query: "weather" } },
  { call_id: "c2", name: "read_file",  arguments: { query: "notes.txt" } },
  { call_id: "c3", name: "calculator", arguments: { query: "42 * 7" } },
];

// .map() starts each tool running (returns an array of Promises)
// Promise.all waits for all of them
const results = await Promise.all(
  toolCalls.map((call) => runTool(call))
);
// results = [{ call_id: "c1", output: "..." }, { call_id: "c2", ... }, ...]
```

Key point: `.map()` does NOT await each call — it just *starts* each one and
returns a Promise. Then `Promise.all` awaits all of them together.

---

## Syntax notes

### Array destructuring

```js
const arr = [10, 20, 30];
const [x, y, z] = arr;  // x=10, y=20, z=30
```

Works with `Promise.all` because it returns an array.

### Constructing a Promise manually

```js
function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
```

`resolve` and `reject` are functions you call to "complete" the promise.
You'll see this pattern in utility helpers. You don't write it often.

---

## Exercises

Open `day03/04-exercises.js` and complete each exercise.

1. Fetch 3 URLs in parallel with `Promise.all` and log all results.
2. Fetch a mix of good/bad URLs with `Promise.allSettled` and log each outcome.
3. Use `.map()` + `Promise.all` to double an array of numbers asynchronously.
4. *(Stretch)* Run tools with `Promise.allSettled`, log success/failure for each.

---

## Solutions

### Exercise 1
```js
const results = await Promise.all(urls.map((url) => fakeGet(url)));
for (const r of results) console.log(r.data);
```

### Exercise 2
```js
const results = await Promise.allSettled(mixedUrls.map((url) => fakeGet(url)));
for (const r of results) {
  if (r.status === "fulfilled") console.log("OK:", r.value.data);
  else console.log("FAIL:", r.reason.message);
}
```

### Exercise 3
```js
const doubled = await Promise.all(numbers.map((n) => doubleAsync(n)));
console.log(doubled); // [2, 4, 6, 8]
```

### Exercise 4
```js
const results = await Promise.allSettled(tools.map((name) => runTool(name)));
for (let i = 0; i < results.length; i++) {
  const r = results[i];
  if (r.status === "fulfilled") {
    console.log(`Tool ${tools[i]} succeeded:`, r.value);
  } else {
    console.log(`Tool ${tools[i]} failed:`, r.reason.message);
  }
}
```

---

## Recap

- `await` one-by-one is **sequential** — total time = sum of all waits.
- `Promise.all` is **parallel** — total time = the *slowest* single wait.
- `Promise.all` fails fast on the first rejection.
- `Promise.allSettled` never throws — use it when partial results are useful.
- The real pattern: `.map(fn)` to build the promise array, `Promise.all(...)` to run it.

---

## Q&A

*(Questions from this session will be added here.)*

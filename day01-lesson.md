# Day 1 — JavaScript Patterns You'll See Everywhere

**Goal:** Learn the small syntax features that appear in nearly every file in week1-3.
These aren't big concepts — they're just shorthand. Once you recognise them, the real code
becomes much easier to scan.

**Connects to:** `config.js`, `agent.js`, `ai.js`, and almost every other file in week1-3
use these patterns constantly — especially `?.`, `??`, and spread in function arguments.

---

## Concepts

### 1. Optional chaining `?.`

Safely read a nested property that might not exist. Instead of crashing with a TypeError,
it returns `undefined`.

```js
// Without ?.  — crashes if profile is undefined
user.profile.bio

// With ?.  — returns undefined safely
user.profile?.bio
```

File: `day01/01-optional-chaining.js`

```js
const user = { address: { city: "Warsaw" } };

console.log(user.address?.city);    // "Warsaw"
console.log(user.profile?.bio);     // undefined  (no crash)
console.log(user.address?.zip);     // undefined

// Method calls
console.log(obj.farewell?.());      // undefined  (method missing — no crash)

// Arrays
const arr = null;
console.log(arr?.[0]);              // undefined
```

**When you'll see it in week1-3:**
```js
// agent.js — checking if the response has tool calls
const toolCalls = response.output?.filter(item => item.type === "function_call");
```

---

### 2. Nullish coalescing `??`

Provide a fallback value, but **only** when the left side is `null` or `undefined`.
Unlike `||`, it does **not** treat `0`, `""`, or `false` as "missing".

File: `day01/02-nullish-coalescing.js`

```js
const score = 0;

score ?? 100    // 0   — 0 is a valid value, no fallback
score || 100    // 100 — || treats 0 as falsy, fires fallback (often a bug!)
```

**Rule of thumb:** Use `??` when the value might legitimately be `0`, `""`, or `false`.
Use `||` only when you really want to treat those as "empty".

**When you'll see it in week1-3:**
```js
// ai.js
const maxTokens = options.maxTokens ?? 4096;
```

---

### 3. Spread operator `...`

Unpacks the contents of an object or array into another.

File: `day01/03-spread-objects.js`

**Objects — merge and override:**
```js
const defaults = { color: "blue", size: 10 };
const overrides = { color: "red" };

const result = { ...defaults, ...overrides };
// { color: "red", size: 10 }
// Later keys win. Originals are not changed.
```

**Arrays — combine:**
```js
const a = [1, 2, 3];
const b = [4, 5, 6];
const combined = [...a, ...b];  // [1, 2, 3, 4, 5, 6]
```

**When you'll see it in week1-3:**
```js
// Building a request body — merge base options with caller's options
const body = { model: "gpt-4o", ...userOptions };

// Adding a tool result to the conversation history
messages = [...messages, { role: "tool", content: result }];
```

---

### 4. Rest parameters `...rest`

Collects the remaining function arguments into a **real array**.
Must be the **last** parameter.

File: `day01/04-rest-parameters.js`

```js
function sum(...numbers) {
  // numbers is an array: [1, 2, 3]
  return numbers.reduce((total, n) => total + n, 0);
}

sum(1, 2, 3);   // 6
```

**Also works in destructuring:**
```js
const [first, ...rest] = [10, 20, 30, 40];
// first = 10,  rest = [20, 30, 40]

const { name, ...other } = { name: "Alice", age: 30, city: "Warsaw" };
// name = "Alice",  other = { age: 30, city: "Warsaw" }
```

**When you'll see it in week1-3:**
```js
// Passing through unknown options
function createAgent(name, ...toolNames) { ... }
```

---

## Syntax notes

| Syntax | What it does | Returns when missing |
|--------|-------------|----------------------|
| `a?.b` | read `b` if `a` exists | `undefined` |
| `a?.()` | call `a` if it's a function | `undefined` |
| `a ?? b` | use `b` only if `a` is `null`/`undefined` | — |
| `a \|\| b` | use `b` if `a` is falsy (0, "", false, null, undefined) | — |
| `{ ...obj }` | copy all properties of `obj` into a new object | — |
| `...rest` (param) | collect remaining args into an array | — |

---

## Exercises

**Exercise 1**

Given this object:
```js
const config = {
  server: {
    port: 3000,
  },
};
```
Write one line that reads `config.server.port`. Then write one line that safely reads
`config.database.host` without crashing.

---

**Exercise 2**

You have:
```js
const userInput = { theme: "dark", fontSize: 0 };
const defaults  = { theme: "light", fontSize: 14, language: "en" };
```
Write code that produces a final config where:
- `userInput` overrides `defaults`
- `fontSize` stays `0` (the user set it intentionally — don't fall back to 14)

Use spread for the merge and `??` to verify `fontSize` is preserved correctly.

---

**Exercise 3**

Write a function `buildMessage(role, ...lines)` that:
- Takes a `role` string (e.g. `"user"`)
- Takes any number of additional string arguments
- Returns an object `{ role, content }` where `content` is all the extra strings joined
  with a newline `"\n"`

Example:
```js
buildMessage("user", "Hello", "How are you?")
// { role: "user", content: "Hello\nHow are you?" }
```

---

**Exercise 4**

Given:
```js
const response = null;
```
Write one expression using `?.` and `??` together that reads `response.choices[0].text`
and falls back to `"(no response)"` if anything is missing.

---

## Solutions

**Exercise 1**
```js
console.log(config.server.port);         // 3000
console.log(config.database?.host);      // undefined  (no crash)
```

**Exercise 2**
```js
const defaults  = { theme: "light", fontSize: 14, language: "en" };
const userInput = { theme: "dark", fontSize: 0 };

const final = { ...defaults, ...userInput };
console.log(final);
// { theme: "dark", fontSize: 0, language: "en" }

// Verify fontSize with ??
console.log(final.fontSize ?? 14);  // 0 — correct, ?? does not replace 0
```

**Exercise 3**
```js
function buildMessage(role, ...lines) {
  return { role, content: lines.join("\n") };
}

console.log(buildMessage("user", "Hello", "How are you?"));
// { role: "user", content: "Hello\nHow are you?" }
```

**Exercise 4**
```js
const response = null;
const text = response?.choices?.[0]?.text ?? "(no response)";
console.log(text);  // "(no response)"
```

---

## Recap

- `?.` — stop and return `undefined` instead of crashing on a missing property
- `??` — fallback only for `null`/`undefined`; use it instead of `||` when `0` or `""` are valid
- `...spread` — unpack an object or array into another; later keys win in objects
- `...rest` — in a function signature, collects remaining args into an array

These four patterns are tiny but they appear on almost every page of the week1-3 code.
Recognising them quickly will save you a lot of confusion.

---

## Q&A

*(Questions from this lesson will be added here)*

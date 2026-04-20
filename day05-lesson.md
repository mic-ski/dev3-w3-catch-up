# Day 5 — Data structures: Set, Map, Buffer, and regex

**Goal:** Understand the four data tools that appear in `config.js`, `translator.js`, and `resolver.js` — so you can read those files without getting stuck.

**Connects to real code:**
- `Set` → `config.js` (validating provider names), `translator.js` (preventing double-processing)
- `Buffer` + `.toString("base64")` → `resolver.js` (`readAsBase64`)
- Regex + `matchAll` → `resolver.js` (`FILE_REF_PATTERN`, `resolveInString`)

---

## 1. Set

A `Set` stores **unique values**. Adding a duplicate is silently ignored.

```js
const colors = new Set();
colors.add("red");
colors.add("blue");
colors.add("red");   // duplicate — ignored

colors.has("red");   // true
colors.has("green"); // false
colors.size;         // 2
colors.delete("blue");
```

**Real use in `config.js`:**

```js
const VALID_PROVIDERS = new Set(["openai", "openrouter"]);

if (!VALID_PROVIDERS.has(requestedProvider)) {
  throw new Error(`Unknown provider: ${requestedProvider}`);
}
```

The Set is used as an **efficient membership check** — "is this value in the allowed list?"  
You could do the same with an array and `.includes()`, but `.has()` is faster and the intent is clearer.

**Real use in `translator.js`:**

```js
const inProgress = new Set();
const loggedSkipped = new Set();

if (inProgress.has(filename)) {
  if (!loggedSkipped.has(filename)) {
    console.log(`Skipping ${filename}`);
    loggedSkipped.add(filename);
  }
  return;
}
inProgress.add(filename);
```

Two Sets acting as **locks** — one to track what's being processed, one to avoid logging the same skip message repeatedly.

See: `day05/01-set.js`, `day05/02-set-in-progress.js`

---

## 2. Map

A `Map` is a key/value store like a plain object, but **keys can be any type** (not just strings).

```js
const scores = new Map();
scores.set("Alice", 95);
scores.get("Alice");  // 95
scores.has("Alice");  // true
scores.delete("Alice");
```

Less common in week1-3 than `Set`, but worth knowing when you see it. Use a plain object when keys are fixed known strings; use `Map` when keys are dynamic or non-string.

See: `day05/06-map.js`

---

## 3. Buffer and base64

A **Buffer** holds raw bytes — binary data. `fs/promises`'s `readFile()` returns one.

```js
const buffer = await readFile(fullPath); // Buffer, not a string
return buffer.toString("base64");        // converts bytes → base64 string
```

**Why base64?** Binary files (images, PDFs) contain bytes that can't be put directly in a JSON string. Base64 encodes those bytes as printable ASCII characters, so you can embed them in JSON and send them to an API.

```js
const buf = Buffer.from("Hello!");
buf.toString();         // "Hello!"
buf.toString("base64"); // "SGVsbG8h"
```

**Real code from `resolver.js`:**

```js
const readAsBase64 = async (workspaceRoot, relativePath) => {
  const fullPath = join(workspaceRoot, relativePath);
  const buffer = await readFile(fullPath);  // Buffer
  return buffer.toString("base64");         // string
};
```

See: `day05/03-buffer-base64.js`

---

## 4. Regex basics

A regex is a **search pattern** written between `/` slashes.

```js
/pattern/flags
```

### `.match()` — find the first match

```js
const str = "My name is Alice and her name is Bob";

const result = str.match(/name is (\w+)/);
result[0]; // "name is Alice"  ← full match
result[1]; // "Alice"          ← capture group 1
```

`(\w+)` is a **capture group** — the parentheses grab a sub-part of the match.  
`\w` matches any word character (letters, digits, underscore).

### `.matchAll()` with `g` flag — find ALL matches with capture groups

```js
const all = [...str.matchAll(/name is (\w+)/g)];
all[0][1]; // "Alice"
all[1][1]; // "Bob"
```

- The `g` flag means "global" — find all matches, not just the first
- `matchAll` returns an iterator, so spread it with `[...]` to get an array
- Each item is like: `[fullMatch, group1, group2, ..., index, input]`

See: `day05/04-regex-basics.js`

---

## 5. The real FILE_REF_PATTERN

From `resolver.js`:

```js
const FILE_REF_PATTERN = /\{\{file:([^}]+)\}\}/g;
```

Breaking it down piece by piece:

| Part | Meaning |
|------|---------|
| `\{\{` | literal `{{` (braces must be escaped with `\`) |
| `file:` | literal text "file:" |
| `([^}]+)` | capture group: one or more chars that are **not** `}` |
| `\}\}` | literal `}}` |
| `g` | find all matches |

**What it matches:** `{{file:docs/readme.md}}`  
**What it captures:** `docs/readme.md`

**Real usage:**

```js
const resolveInString = async (str, workspaceRoot) => {
  const matches = [...str.matchAll(FILE_REF_PATTERN)];
  if (matches.length === 0) return str;

  let result = str;
  for (const match of matches) {
    const [placeholder, filePath] = match;
    const base64 = await readAsBase64(workspaceRoot, filePath);
    result = result.replace(placeholder, base64);
  }
  return result;
};
```

**Walk-through:**
1. `matchAll` finds every `{{file:...}}` in the string
2. For each one, `match[0]` = the full placeholder, `match[1]` = the file path
3. Read the file → convert to base64 → replace the placeholder with the base64 string

See: `day05/05-file-ref-pattern.js`

---

## Syntax notes

- `new Set()` / `new Map()` — the `new` keyword creates an instance
- `[...iterator]` — spread syntax turns any iterable (Set, Map, matchAll result) into an array
- `[^}]` in regex — the `^` inside `[]` means "NOT these characters"
- `buffer.toString("base64")` — the string `"base64"` is the encoding name; `"utf8"` is the default

---

## Exercises

**Exercise 1 — Set membership check**  
Create a `Set` of allowed file extensions: `["jpg", "png", "gif"]`.  
Write a function `isImageFile(filename)` that returns `true` if the file's extension is in the set.  
Test with `"photo.jpg"` (true) and `"doc.pdf"` (false).  
Hint: `filename.split(".").pop()` gets the extension.

**Exercise 2 — Buffer round-trip**  
Create a Buffer from the string `"Day 5 rocks"`.  
Print the base64 version.  
Then decode it back to a plain string and print that.

**Exercise 3 — Regex capture groups**  
Given this string:
```
"user: Alice, age: 30, user: Bob, age: 25"
```
Use `matchAll` with a regex to extract all names (the words after `"user: "`).  
Print each name on its own line.

**Exercise 4 — Simulate FILE_REF_PATTERN**  
Given this input string:
```
"Load {{file:a.txt}} and also {{file:b/c.txt}}"
```
Use `FILE_REF_PATTERN` and `matchAll` to print each file path found.  
(Don't actually read files — just log the paths.)

---

## Solutions

**Exercise 1**
```js
const IMAGE_EXTENSIONS = new Set(["jpg", "png", "gif"]);

function isImageFile(filename) {
  const ext = filename.split(".").pop();
  return IMAGE_EXTENSIONS.has(ext);
}

console.log(isImageFile("photo.jpg")); // true
console.log(isImageFile("doc.pdf"));   // false
```

**Exercise 2**
```js
const buf = Buffer.from("Day 5 rocks");
const encoded = buf.toString("base64");
console.log(encoded);                              // "RGF5IDUgcm9ja3M="
console.log(Buffer.from(encoded, "base64").toString()); // "Day 5 rocks"
```

**Exercise 3**
```js
const str = "user: Alice, age: 30, user: Bob, age: 25";
const matches = [...str.matchAll(/user: (\w+)/g)];
for (const match of matches) {
  console.log(match[1]); // "Alice", then "Bob"
}
```

**Exercise 4**
```js
const FILE_REF_PATTERN = /\{\{file:([^}]+)\}\}/g;
const input = "Load {{file:a.txt}} and also {{file:b/c.txt}}";
const matches = [...input.matchAll(FILE_REF_PATTERN)];
for (const match of matches) {
  console.log(match[1]); // "a.txt", then "b/c.txt"
}
```

---

## Recap

| Tool | What it does | Real use |
|------|-------------|---------|
| `Set` | Unique values, fast `.has()` | Valid provider list, in-progress lock |
| `Map` | Key/value, any key type | Less common, but you'll see it |
| `Buffer` | Raw binary bytes | Reading files before base64-encoding |
| `.toString("base64")` | Converts bytes to ASCII-safe string | Embedding files in JSON API calls |
| Regex `/pattern/g` | Search pattern in a string | `FILE_REF_PATTERN` in resolver.js |
| `.matchAll()` | All matches with capture groups | Extracting file paths from tool args |

After today you can read `resolver.js` in full — it's the most "dense" file in the codebase and it uses almost everything from Days 2–5.

---

## Q&A

*(Questions from this lesson will be added here.)*

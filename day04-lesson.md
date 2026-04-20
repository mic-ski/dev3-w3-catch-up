# Day 4 — ES Module paths and useful Node.js features

**Day goal:** Understand the four small patterns that appear near the top of almost every file in week1-3 — how the file knows its own path, how to build paths from it, how to run code on a timer, and how to clean up before the process exits.

**Connects to the real code:**
- `import.meta.url` + `fileURLToPath` + `dirname` → `01_03_mcp_core/src/client.js` line 24, `01_03_mcp_translator/src/mcp/client.js` lines 9–11
- `setInterval` → `01_03_mcp_translator/src/translator.js` — the polling loop at the bottom
- `process.on("SIGINT")` / `process.on("SIGTERM")` → shutdown handlers in server and client scripts

---

## 1. Why `__dirname` doesn't exist in ES modules

In the old CommonJS style (files that use `require()`), Node.js automatically gave you two variables:

- `__filename` — the full path to the current file
- `__dirname` — the directory that file lives in

When you switched to ES modules (files that use `import`), Node.js removed those variables. Instead it gives you a different thing: `import.meta.url`.

---

## 2. `import.meta.url`

`import.meta` is a special object that ES modules provide. It holds metadata about the current module. The most useful property is `.url`:

```js
console.log(import.meta.url);
// → file:///C:/VSCODE/dev4-w3-catch-up/day04/01-import-meta-url.js
```

Notice it's a **URL string** — it starts with `file://`. That's not a plain file path, so you can't use it directly with `fs.readFile` or `path.join`.

---

## 3. Converting the URL to a path — `fileURLToPath`

```js
import { fileURLToPath } from "url";   // built-in Node.js module

const __filename = fileURLToPath(import.meta.url);
// → C:\VSCODE\dev4-w3-catch-up\day04\01-import-meta-url.js
```

`fileURLToPath` strips the `file://` prefix and decodes any special characters. The result is the plain file path you're used to.

---

## 4. Getting the directory — `path.dirname`

```js
import { dirname } from "path";   // built-in Node.js module

const __dirname = dirname(__filename);
// → C:\VSCODE\dev4-w3-catch-up\day04
```

`dirname` returns everything except the filename at the end. Now `__dirname` works the same way it did in old-style CommonJS.

**These two lines appear together at the top of files in week1-3:**

```js
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

See: `day04/01-import-meta-url.js`

---

## 5. Building paths with `path.join`

Once you have `__dirname`, you can build paths relative to the current file using `join()`:

```js
import { join } from "path";

// Find server.js in the same folder as this file:
const serverPath = join(__dirname, "server.js");

// Go up one level, then into another folder:
const configPath = join(__dirname, "..", "config.json");
```

`join` handles slashes correctly on every OS — no need to worry about `\` vs `/`.

**From the real `client.js`:**
```js
const resolvedPath = serverPath || join(__dirname, "server.js");
```
This finds `server.js` next to `client.js`, no matter where you run the command from.

See: `day04/02-path-join.js`

---

## 6. `setInterval` — running code on a timer

```js
const id = setInterval(fn, ms);   // call fn every ms milliseconds
clearInterval(id);                // stop it
```

- Returns an id (a number) you can use to stop the interval later.
- Runs forever until you call `clearInterval` or the process exits.
- The function is async-safe: you can use `async` functions inside it.

**The polling pattern from `translator.js`:**

```js
// Run once right away
await tick();

// Then run every pollInterval ms (e.g. every 5000ms)
setInterval(tick, config.pollInterval);
```

The translator checks for new files every few seconds. Instead of `await`-ing the interval (you can't — `setInterval` doesn't return a promise), it just fires and forgets each tick.

See: `day04/03-set-interval.js`

---

## 7. Signal handlers — cleaning up before exit

When you press Ctrl+C in the terminal, the OS sends a **signal** called `SIGINT` to your process. By default Node.js just exits. You can intercept that signal to run cleanup code first.

```js
process.on("SIGINT", () => {
  // Close database connections, flush logs, etc.
  process.exit(0);   // 0 = clean exit
});

process.on("SIGTERM", () => {
  // Same, but triggered by kill commands or Docker/Kubernetes
  process.exit(0);
});
```

| Signal | When it fires |
|--------|---------------|
| `SIGINT` | User pressed Ctrl+C |
| `SIGTERM` | OS or another process sent a "please stop" message |

If you forget `process.exit(0)` inside the handler, the process will hang after Ctrl+C.

See: `day04/04-signal-handlers.js`

---

## 8. Reading the real code

### `01_03_mcp_core/src/client.js` — the path pattern

```js
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
//                 ↑ get dir    ↑ convert URL to path   ↑ URL of this file

const resolvedPath = serverPath || join(__dirname, "server.js");
// If no serverPath was passed, look for server.js next to this file.
```

Notice it combines `dirname` and `fileURLToPath` on one line — same two steps, just compressed.

### `01_03_mcp_translator/src/translator.js` — the polling loop

```js
// Initial run
await tick();

// Start polling
setInterval(tick, config.pollInterval);
```

`tick` is an async function that:
1. Lists files in the source folder
2. Lists files in the target folder
3. Translates anything that's in source but not in target

---

## Exercises

**Exercise 1**
Create a file `day04/ex1.js`. Print:
- `import.meta.url`
- The converted `__filename`
- The converted `__dirname`

**Exercise 2**
Create `day04/ex2.js`. Use `join` to build a path to a (pretend) config file called `settings.json` that lives two directories above this file. Print the result.

**Exercise 3**
Create `day04/ex3.js`. Use `setInterval` to print "tick" every 500ms. After 4 ticks, clear the interval and print "done".

**Exercise 4**
Create `day04/ex4.js`. Add a `SIGINT` handler that prints "Shutting down..." and exits cleanly. Keep the process alive with a `setInterval`. Test it by pressing Ctrl+C.

---

## Solutions

**Exercise 1**
```js
import { fileURLToPath } from "url";
import { dirname } from "path";

console.log(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
console.log(__filename);
console.log(__dirname);
```

**Exercise 2**
```js
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const configPath = join(__dirname, "..", "..", "settings.json");
console.log(configPath);
```

**Exercise 3**
```js
let count = 0;
const id = setInterval(() => {
  count++;
  console.log("tick");
  if (count >= 4) {
    clearInterval(id);
    console.log("done");
  }
}, 500);
```

**Exercise 4**
```js
process.on("SIGINT", () => {
  console.log("Shutting down...");
  process.exit(0);
});

setInterval(() => {}, 60_000);
console.log("Running — press Ctrl+C");
```

---

## Recap

| Pattern | What it does |
|---------|-------------|
| `import.meta.url` | URL of the current file (ES modules only) |
| `fileURLToPath(url)` | Converts that URL to a plain file path |
| `dirname(path)` | Returns the directory part of a path |
| `join(a, b, ...)` | Safely glues path segments together |
| `setInterval(fn, ms)` | Calls fn repeatedly every ms milliseconds |
| `clearInterval(id)` | Stops a running interval |
| `process.on("SIGINT", fn)` | Runs fn when user presses Ctrl+C |
| `process.on("SIGTERM", fn)` | Runs fn when OS sends a kill signal |

These four patterns — path reconstruction, path joining, polling, and graceful shutdown — appear in almost every long-running Node.js program. You now have a complete mental model of what those top-of-file lines are doing.

---

## Q&A

*(Questions from this lesson will be collected here.)*

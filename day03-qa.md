# Day 3 — Q&A

---

**Q: Does `Promise.all` build the results array automatically, like a built-in `.push()`?**

Yes. `Promise.all` always resolves to an array of all results, in the same order as the input array. You don't need to push anything manually. Order is guaranteed even if some promises finish earlier than others.

---

**Q: The comment says `.map()` "starts running immediately" — does `.map()` do that?**

`.map()` itself isn't async. But because `runTool` is an `async` function, calling it returns a Promise and starts executing in the background immediately. By the time `.map()` finishes looping, all tools are already running in parallel.

---

**Q: What exactly is `toolCalls`?**

An array of objects produced by the LLM — each one describes a tool the model wants to run, including which tool and what arguments to pass. The LLM doesn't run the tools itself; it just produces these objects and your code does the actual running.

Example:
```js
[
  { name: "readFile",  arguments: '{"path": "notes.txt"}' },
  { name: "searchWeb", arguments: '{"query": "weather today"}' },
]
```

---

**Q: In `.map(function(call) { ... })`, what is `call`?**

Just a name you give to the current element as `.map()` loops through the array. It could be called anything (`item`, `toolCall`, `x`). `.map()` hands each element to your function one at a time and you need a name to refer to it inside the function body.

---

**Q: Is a `for` loop the most expanded, beginner-friendly version of `.map()` + `Promise.all`?**

Yes. This:
```js
const results = await Promise.all(toolCalls.map(call => runTool(call)))
```

Is equivalent to:
```js
const promises = []

for (const call of toolCalls) {
  const promise = runTool(call)
  promises.push(promise)
}

const results = await Promise.all(promises)
```

`.map()` is just a shorter way to write the loop + push pattern.

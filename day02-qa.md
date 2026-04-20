# Day 2 — Q&A

---

**Q: What is a "static method"?**

A function that lives on the constructor itself, not on instances.
`Object.keys(obj)` is called on `Object` — you pass the object in as an argument.
Plain objects (`{ }`) have no instance methods like `.map()`, so you use these static
methods to bridge the gap: `Object.entries(obj)` turns the object into an array first.

---

**Q: Can I reduce `s.enabled === true` to just `s.enabled` in a `.filter()`?**

Yes, if `enabled` is a real boolean. `s.enabled` is already `true` or `false`, so
`=== true` is redundant. The only case where they differ is if `enabled` could hold a
truthy non-boolean value like `1` or `"yes"` — then `=== true` would reject those.

---

**Q: In `.filter(([key, value]) => value.enabled)` — do I need to destructure?**

No. These are equivalent:

```js
.filter((pair) => pair[1].enabled)       // index access
.filter(([key, value]) => value.enabled) // destructured — more readable
.filter(([_, value]) => value.enabled)   // if you don't use the key at all
```

Destructuring just gives readable names instead of `[0]` and `[1]`. Convention in
real code is to destructure.

---

**Q: How do you convert an array of objects into one flat object?**

You need to decide what the keys should be first. Common pattern — key by a property:

```js
const users = [{ id: "alice", score: 90 }, { id: "bob", score: 75 }];
const obj = Object.fromEntries(users.map((u) => [u.id, u.score]));
// { alice: 90, bob: 75 }
```

---

**Q: Why does `console.log` print `[ 50, 80 ]` with spaces instead of `[50, 80]`?**

Pure formatting by Node.js — the data is identical. `console.log` adds spaces inside
brackets when printing arrays. It has no effect on the actual value.

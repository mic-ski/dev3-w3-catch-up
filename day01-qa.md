# Day 1 — Q&A

---

**Q: Is `user.profile?.bio` enough, or do I need `user.profile?.bio?`**

`user.profile?.bio` is correct. The `?.` goes before the property you're protecting.
`bio?` with a trailing `?` is not valid syntax. If you want to chain further into `bio`,
you'd write `user.profile?.bio?.text`.

---

**Q: What if `profile` exists but the `bio` key doesn't?**

Accessing a missing key on an existing object just returns `undefined` — no crash.
`?.` is only needed when the object before the dot might be `null` or `undefined`.

---

**Q: Does `?.` work on arrays too?**

Yes. Syntax is `arr?.[index]`. A missing index already returns `undefined` safely;
the `?.` is only needed if `arr` itself might be `null` or `undefined`.

---

**Q: What is the difference between `null` and `undefined`?**

- `undefined` — JavaScript set it automatically (variable declared but never assigned, missing key, missing index).
- `null` — a developer set it on purpose to mean "intentionally empty".
- Both trigger the `??` fallback.
- In Python both are roughly equivalent to `None`, just with different origins.

---

**Q: When `settings` is `null`, is `settings?.timeout` `null` or `undefined`?**

It is `undefined`. The `?.` operator always short-circuits to `undefined`, never `null`.
So `settings?.timeout ?? 5000` works because `??` catches `undefined`.

---

**Q: Why use spread `{ ...defaults, name: "box" }` instead of just adding a key normally?**

`defaults.name = "box"` works but mutates the original object.
Spread creates a new object, leaving the original untouched — important when multiple
parts of the code hold a reference to the same object.

---

**Q: Spread is a shallow copy — what does that mean exactly?**

Shallow = only top-level keys are copied. Nested objects are not duplicated; both the
original and the copy hold a reference (pointer) to the same nested object in memory.
Changing a nested value through the copy also changes it in the original.
For a full deep copy use `structuredClone(obj)`.

---

**Q: Is this the same as pointers in C?**

Yes. A nested object is just a reference (memory address). Spread copies the address,
not the object it points to — same behaviour as copying a pointer in C.

---

**Q: What does `.reduce((total, n) => total + n, 0)` do?**

Boils an array down to a single value. `total` is the running result, `n` is the
current element, `0` is the starting value. Equivalent to Python's
`functools.reduce(lambda total, n: total + n, numbers, 0)` — or just `sum(numbers)`.

---

**Q: Why use rest parameters `...numbers` instead of a normal `numbers` array parameter?**

Rest lets callers pass individual arguments: `sum(1, 2, 3, 4)`.
A normal parameter would require an array: `sum([1, 2, 3, 4])`.
Python equivalent: `*args`.

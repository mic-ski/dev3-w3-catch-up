// File: day03/01-promise-all-basics.js
// Run: node 01-promise-all-basics.js
// Topic: Promise.all — wait for all promises at once

// A fake async task that takes `ms` milliseconds to complete
function delay(label, ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(`${label} done`), ms);
  });
}

// --- Sequential (slow) ---
async function runSequential() {
  console.log("--- Sequential ---");
  const start = Date.now();

  const a = await delay("task-A", 300); // wait 300ms, THEN move on
  const b = await delay("task-B", 300); // wait another 300ms
  const c = await delay("task-C", 300); // wait another 300ms

  const elapsed = Date.now() - start;
  console.log(a, b, c);
  console.log(`Total time: ~${elapsed}ms`); // ~900ms
}

// --- Parallel (fast) ---
async function runParallel() {
  console.log("--- Parallel ---");
  const start = Date.now();

  // All three start at the same moment
  // Promise.all takes an array of Promises
  // It returns a single Promise that resolves to an array of results
  const [a, b, c] = await Promise.all([
    delay("task-A", 300),
    delay("task-B", 300),
    delay("task-C", 300),
  ]);

  const elapsed = Date.now() - start;
  console.log(a, b, c);
  console.log(`Total time: ~${elapsed}ms`); // ~300ms — they all ran at once
}

// Run both and compare
await runSequential();
await runParallel();

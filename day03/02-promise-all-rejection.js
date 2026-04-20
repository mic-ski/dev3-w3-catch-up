// File: day03/02-promise-all-rejection.js
// Run: node 02-promise-all-rejection.js
// Topic: What happens when one promise rejects inside Promise.all

function delay(label, ms, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error(`${label} failed!`));
      } else {
        resolve(`${label} done`);
      }
    }, ms);
  });
}

// --- Promise.all: fails fast ---
// If ANY promise rejects, the whole Promise.all rejects immediately.
// The other promises are still running — you just don't get their results.
async function testAll() {
  console.log("--- Promise.all (one fails) ---");
  try {
    const results = await Promise.all([
      delay("task-A", 100),           // succeeds
      delay("task-B", 200, true),     // FAILS after 200ms
      delay("task-C", 300),           // succeeds, but you never see this
    ]);
    console.log(results); // never reached
  } catch (err) {
    console.log("Caught:", err.message); // "task-B failed!"
  }
}

// --- Promise.allSettled: never throws ---
// Waits for ALL promises, whether they succeed or fail.
// Returns an array of { status, value } or { status, reason } objects.
async function testAllSettled() {
  console.log("\n--- Promise.allSettled (one fails) ---");

  const results = await Promise.allSettled([
    delay("task-A", 100),           // succeeds
    delay("task-B", 200, true),     // fails
    delay("task-C", 300),           // succeeds
  ]);

  for (const result of results) {
    if (result.status === "fulfilled") {
      console.log("OK:", result.value);       // the resolved value
    } else {
      console.log("FAIL:", result.reason.message); // the Error object
    }
  }
}

await testAll();
await testAllSettled();

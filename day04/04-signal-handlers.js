// Filename: 04-signal-handlers.js
// Run with: node 04-signal-handlers.js
// Press Ctrl+C to trigger the SIGINT handler, then the process exits.

// Signals are messages the OS (or terminal) sends to a running process.
// SIGINT → user pressed Ctrl+C
// SIGTERM → OS or another process asked this process to shut down (e.g. Docker stop)

// process.on(signal, fn) — run fn when the signal arrives.
process.on("SIGINT", () => {
  console.log("\nCaught SIGINT (Ctrl+C) — cleaning up...");
  // In real code you'd close DB connections, flush logs, etc.
  console.log("Cleanup done. Goodbye!");
  process.exit(0); // 0 = success exit code
});

process.on("SIGTERM", () => {
  console.log("Caught SIGTERM — shutting down gracefully...");
  process.exit(0);
});

console.log("Running... press Ctrl+C to stop.");

// Keep the process alive so there's something to press Ctrl+C against.
// setInterval with an empty function is a common trick for this.
setInterval(() => {}, 60_000);

// Filename: 03-set-interval.js
// Run with: node 03-set-interval.js
// Press Ctrl+C to stop it.
// Shows the polling pattern used in translator.js.

let count = 0;

// setInterval(fn, ms) — calls fn every ms milliseconds, forever.
// Returns an id you can use to stop it later.
const intervalId = setInterval(() => {
  count++;
  console.log(`Tick #${count} — checking for new files...`);

  // Stop after 5 ticks so the example finishes on its own.
  if (count >= 5) {
    clearInterval(intervalId); // stop the loop
    console.log("Done — interval cleared.");
  }
}, 1000); // every 1000ms = every 1 second

// In translator.js the same pattern runs every config.pollInterval ms,
// scanning a folder for files that haven't been translated yet.
// There is no clearInterval() there — it runs until the process is killed.

// 02-set-in-progress.js — Set used as a "lock" (real pattern from translator.js)
// Run with: node 02-set-in-progress.js

// translator.js uses two Sets to prevent double-processing files:
//   const inProgress = new Set();
//   const loggedSkipped = new Set();

// Here's a simplified version of that pattern:

const inProgress = new Set();
const loggedSkipped = new Set();

function translateFile(filename) {
  // If already being processed, skip
  if (inProgress.has(filename)) {
    if (!loggedSkipped.has(filename)) {
      console.log(`Skipping ${filename} — already in progress`);
      loggedSkipped.add(filename); // only log the skip once
    }
    return;
  }

  inProgress.add(filename);
  console.log(`Translating ${filename}...`);

  // Simulate finishing
  setTimeout(() => {
    inProgress.delete(filename);
    console.log(`Done: ${filename}`);
  }, 100);
}

// Call twice quickly — second call is skipped
translateFile("report.txt");
translateFile("report.txt"); // skipped, logged once
translateFile("report.txt"); // skipped, NOT logged again (loggedSkipped prevents it)

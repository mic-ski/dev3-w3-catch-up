process.on("SIGINT", () => {
  console.log("Shutting down...");
  process.exit(0);
});

setInterval(() => {}, 60_000);
console.log("Running — press Ctrl+C");
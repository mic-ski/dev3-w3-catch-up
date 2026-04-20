// Day 8 — TypeScript basics
// This file is for READING only — you don't need to run it.
// TypeScript adds type annotations to JavaScript.
// It compiles to plain .js before Node runs it.

// 1. Type annotations on variables
const name: string = "Alice";       // string type
const age: number = 30;             // number type
const active: boolean = true;       // boolean type

// 2. Function parameter + return type annotations
function add(a: number, b: number): number {
  return a + b;
}

// 3. Interface — describes the shape of an object
interface ServerOptions {
  name: string;         // required
  version: string;      // required
  instructions?: string; // optional (the ? means it may be absent)
}

// Using the interface
const opts: ServerOptions = {
  name: "my-server",
  version: "1.0.0"
  // instructions is left out — that's fine because it's optional
};

// 4. Function that accepts an interface type
function buildServer(options: ServerOptions): void {
  console.log(`Building ${options.name} v${options.version}`);
  if (options.instructions) {
    console.log("Instructions:", options.instructions);
  }
}

buildServer(opts);

// 5. Array type
const tools: string[] = ["calculate", "summarize", "search"];

// 6. Union type — value can be one of several types
function formatId(id: string | number): string {
  return String(id);
}

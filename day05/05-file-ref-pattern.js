// 05-file-ref-pattern.js — the real FILE_REF_PATTERN from resolver.js
// Run with: node 05-file-ref-pattern.js

// From resolver.js:
//   const FILE_REF_PATTERN = /\{\{file:([^}]+)\}\}/g;
//
// Breaking it down:
//   \{\{       — literal {{
//   file:      — literal "file:"
//   ([^}]+)    — capture group: one or more chars that are NOT "}"
//   \}\}       — literal }}
//   g flag     — find ALL matches

const FILE_REF_PATTERN = /\{\{file:([^}]+)\}\}/g;

// A tool argument string the model might produce:
const toolArg = "Please read {{file:docs/readme.md}} and {{file:data/report.csv}}";

// .matchAll returns all matches WITH capture groups
const matches = [...toolArg.matchAll(FILE_REF_PATTERN)];

for (const match of matches) {
  const placeholder = match[0]; // e.g. "{{file:docs/readme.md}}"
  const filePath    = match[1]; // e.g. "docs/readme.md"
  console.log(`Placeholder: ${placeholder}`);
  console.log(`File path:   ${filePath}`);
  console.log("---");
}

// In the real code, after this loop:
//   const base64 = await readAsBase64(workspaceRoot, filePath);
//   result = result.replace(placeholder, base64);
//
// Each {{file:...}} gets swapped out for the actual base64 file content.

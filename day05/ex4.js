const FILE_REF_PATTERN = /\{\{file:([^}]+)\}\}/g;
const input = "Load {{file:a.txt}} and also {{file:b/c.txt}}";
const matches = [...input.matchAll(FILE_REF_PATTERN)];
for (const match of matches) {
  console.log(match[1]); // "a.txt", then "b/c.txt"
}
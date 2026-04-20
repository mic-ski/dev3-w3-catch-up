const messages = [
  { role: "tool", content: "result A", tokens: 50 },
  { role: "user", content: "prompt", tokens: 10 },
  { role: "tool", content: "result B", tokens: 80 },
  { role: "assistant", content: "answer", tokens: 30 },
];

const array = messages
  .filter((object) => object.role === "tool")
  .map((object) => object.tokens);

console.log(array);

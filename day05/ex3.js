const str = "user: Alice, age: 30, user: Bob, age: 25";
const matches = [...str.matchAll(/user: (\w+)/g)];
for (const match of matches) {
  console.log(match[1]); // "Alice", then "Bob"
}
console.log(matches)
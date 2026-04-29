const numbers = [1, 2, 3, 4];

async function doubleAsync(n) {
  await new Promise((r) => setTimeout(r, 50)); // fake delay
  return n * 2;
}

const doubled = await Promise.all(numbers.map((n) => doubleAsync(n)));
console.log(doubled); // [2, 4, 6, 8]
const userInput = { theme: "dark", fontSize: 0 };
const defaults  = { theme: "light", fontSize: 14, language: "en" };
const config = { ...defaults, ...userInput}

console.log(config)
console.log(config.fontSize ?? 14)
const config = {
  brave: { apiKey: "key1", enabled: true },
  filesystem: { apiKey: "key2", enabled: false },
  memory: { apiKey: "key3", enabled: true },
};

//Use Object.entries() and .filter() to keep only entries where enabled is true. Then use Object.fromEntries() to turn the result back into an object.

const configNew = Object.fromEntries(
  Object.entries(config).filter(([key, value]) => value.enabled),
);

console.log(configNew);


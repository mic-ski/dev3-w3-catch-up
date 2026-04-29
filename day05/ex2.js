const buf = Buffer.from("Day 5 rocks");
const encoded = buf.toString("base64");
console.log(encoded);                              // "RGF5IDUgcm9ja3M="
console.log(Buffer.from(encoded, "base64").toString()); // "Day 5 rocks"
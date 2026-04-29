let count = 0;
const id = setInterval(() => {
  count++;
  console.log("tick");
  if (count >= 4) {
    clearInterval(id);
    console.log("done");
  }
}, 500);
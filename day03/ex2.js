function fakeGet(url, ms = 200) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (url.includes("fail")) {
        reject(new Error(`404: ${url}`));
      } else {
        resolve({ url, data: `content of ${url}` });
      }
    }, ms);
  });
}

const mixedUrls = [
  "https://example.com/good1",
  "https://example.com/fail-page",
  "https://example.com/good2",
];


const results = await Promise.allSettled(mixedUrls.map((url) => fakeGet(url)));
for (const r of results) {
  if (r.status === "fulfilled") console.log("OK:", r.value.data);
  else console.log("FAIL:", r.reason.message);
}
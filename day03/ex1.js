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

const urls = [
  "https://example.com/a",
  "https://example.com/b",
  "https://example.com/c",
];

const results = await Promise.all(urls.map((url) => fakeGet(url)));
for (const r of results) console.log(r.data);
const IMAGE_EXTENSIONS = new Set(["jpg", "png", "gif"]);

function isImageFile(filename) {
  const ext = filename.split(".").pop();
  return IMAGE_EXTENSIONS.has(ext);
}

console.log(isImageFile("photo.jpg")); // true
console.log(isImageFile("doc.pdf"));   // false
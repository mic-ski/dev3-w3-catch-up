const role = "user"
function buildMessage(role, ...lines) {
  console.log({ role: role, content: lines.join("\n")});
}

buildMessage("user", "Hello", "How are you?");
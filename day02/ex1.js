const servers = [
  { name: "filesystem", enabled: true  },
  { name: "brave",      enabled: false },
  { name: "memory",     enabled: true  },
];

const serversEnabled = servers.filter((object) => object.enabled === true)
const serversNames = serversEnabled.map((name) => name.name)

console.log(serversNames)
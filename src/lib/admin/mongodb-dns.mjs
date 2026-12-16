import dns from "node:dns/promises";

let configuredServers;

export function configureMongoDns() {
  const servers = process.env.MONGODB_DNS_SERVERS?.trim();
  if (!servers || servers === configuredServers) return;

  dns.setServers(servers.split(",").map((server) => server.trim()));
  configuredServers = servers;
}

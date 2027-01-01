import { Server } from "@hocuspocus/server";
import { CORE_VERSION } from "@schema-studio/core";

const port = Number(process.env["PORT"] ?? 1234);

const server = new Server({
  name: "schema-studio-collab",
  port,
});

await server.listen();
console.log(`collab server listening on port ${String(port)} (core ${CORE_VERSION})`);

// src/index.ts
import { Server } from "@hocuspocus/server";
import { CORE_VERSION } from "@schema-studio/core";
var port = Number(process.env["PORT"] ?? 1234);
var server = new Server({
  name: "schema-studio-collab",
  port
});
await server.listen();
console.log(`collab server listening on port ${String(port)} (core ${CORE_VERSION})`);
//# sourceMappingURL=index.js.map
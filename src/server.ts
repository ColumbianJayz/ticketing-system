import { createServer, type ServerResponse } from "node:http";
import { config } from "./config.ts";
import { checkDatabase } from "./db.ts";
import { handleHealth } from "./handlers/health.ts";

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    const response = await handleHealth(checkDatabase);
    sendJson(res, response.statusCode, response.body);
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(config.port, "127.0.0.1", () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});

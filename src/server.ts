import { createServer, type ServerResponse } from "node:http";
import { config } from "./config.ts";
import { checkDatabase } from "./db.ts";
import { handleHealth } from "./handlers/health.ts";
import { handleShowAvailability } from "./handlers/show-availability.ts";
import { handleShowSeats } from "./handlers/show-seats.ts";
import { getShowSeats, getSoldSeatIds, showExists } from "./queries/shows.ts";

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const path = (req.url ?? "/").split("?")[0];

  if (req.method === "GET" && path === "/health") {
    const response = await handleHealth(checkDatabase);
    sendJson(res, response.statusCode, response.body);
    return;
  }

  const showSeatsMatch = path.match(/^\/shows\/([^/]+)\/seats$/);
  if (req.method === "GET" && showSeatsMatch) {
    const response = await handleShowSeats(showSeatsMatch[1], showExists, getShowSeats);
    sendJson(res, response.statusCode, response.body);
    return;
  }

  const showAvailabilityMatch = path.match(/^\/shows\/([^/]+)\/availability$/);
  if (req.method === "GET" && showAvailabilityMatch) {
    const response = await handleShowAvailability(
      showAvailabilityMatch[1],
      showExists,
      getSoldSeatIds,
    );
    sendJson(res, response.statusCode, response.body);
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(config.port, "127.0.0.1", () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});

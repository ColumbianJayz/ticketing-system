import { expect, test } from "vitest";
import { handleHealth } from "./health.ts";

test("returns 200 when the database check succeeds", async () => {
  const response = await handleHealth(async () => {});

  expect(response).toEqual({ statusCode: 200, body: { status: "ok" } });
});

test("returns 503 when the database check fails", async () => {
  const response = await handleHealth(async () => {
    throw new Error("database unavailable");
  });

  expect(response).toEqual({ statusCode: 503, body: { status: "error" } });
});

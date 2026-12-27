import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { handleShowAvailability } from "./show-availability.ts";

const requestTime = "2027-01-01T12:00:00.000Z";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(requestTime);
});

afterEach(() => {
  vi.useRealTimers();
});

test("returns 200 with sold seat ids and the time before the read", async () => {
  const response = await handleShowAvailability("7", async () => true, async () => {
    vi.setSystemTime("2027-01-01T12:00:05.000Z");
    return [101, 102];
  });

  expect(response).toEqual({
    statusCode: 200,
    body: { showId: 7, asOf: requestTime, unavailable: [101, 102] },
  });
});

test("returns 200 with an empty list when nothing is sold", async () => {
  const response = await handleShowAvailability("7", async () => true, async () => []);

  expect(response).toEqual({
    statusCode: 200,
    body: { showId: 7, asOf: requestTime, unavailable: [] },
  });
});

test("returns 400 for an invalid show id without querying the database", async () => {
  const showExists = vi.fn(async () => true);
  const getSoldSeatIds = vi.fn(async () => [101]);

  const response = await handleShowAvailability("abc", showExists, getSoldSeatIds);

  expect(response).toEqual({
    statusCode: 400,
    body: { error: "Show id must be a positive integer, got: abc" },
  });
  expect(showExists).not.toHaveBeenCalled();
  expect(getSoldSeatIds).not.toHaveBeenCalled();
});

test("returns 404 when the show does not exist", async () => {
  const response = await handleShowAvailability("7", async () => false, async () => []);

  expect(response).toEqual({
    statusCode: 404,
    body: { error: "Show 7 was not found" },
  });
});

test("returns a generic 500 and logs the real error when the database throws", async () => {
  const dbError = new Error("connection refused");
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

  const response = await handleShowAvailability("7", async () => true, async () => {
    throw dbError;
  });

  expect(response).toEqual({
    statusCode: 500,
    body: { error: "Internal server error" },
  });
  expect(consoleError).toHaveBeenCalledWith(
    "Failed to load availability for show 7:",
    dbError,
  );
  consoleError.mockRestore();
});

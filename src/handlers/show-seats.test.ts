import { expect, test, vi } from "vitest";
import { handleShowSeats, type Seat } from "./show-seats.ts";

const seat: Seat = {
  id: 101,
  section: "F1",
  row: "A",
  seatNumber: "1",
  priceCents: 25000,
};

test("returns 200 with the show's seats", async () => {
  const response = await handleShowSeats("7", async () => true, async () => [seat]);

  expect(response).toEqual({ statusCode: 200, body: { showId: 7, seats: [seat] } });
});

test("returns 200 with an empty list when the show has no seats", async () => {
  const response = await handleShowSeats("7", async () => true, async () => []);

  expect(response).toEqual({ statusCode: 200, body: { showId: 7, seats: [] } });
});

test.each(["abc", "0", "-1", "1.5", "1e3", "99999999999999999999"])(
  "returns 400 for show id %s without querying the database",
  async (rawShowId) => {
    const showExists = vi.fn(async () => true);
    const getShowSeats = vi.fn(async () => [seat]);

    const response = await handleShowSeats(rawShowId, showExists, getShowSeats);

    expect(response).toEqual({
      statusCode: 400,
      body: { error: `Show id must be a positive integer, got: ${rawShowId}` },
    });
    expect(showExists).not.toHaveBeenCalled();
    expect(getShowSeats).not.toHaveBeenCalled();
  },
);

test("returns 404 when the show does not exist", async () => {
  const response = await handleShowSeats("7", async () => false, async () => []);

  expect(response).toEqual({
    statusCode: 404,
    body: { error: "Show 7 was not found" },
  });
});

test("returns a generic 500 and logs the real error when the database throws", async () => {
  const dbError = new Error("connection refused");
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

  const response = await handleShowSeats(
    "7",
    async () => true,
    async () => {
      throw dbError;
    },
  );

  expect(response).toEqual({
    statusCode: 500,
    body: { error: "Internal server error" },
  });
  expect(consoleError).toHaveBeenCalledWith("Failed to load seats for show 7:", dbError);
  consoleError.mockRestore();
});

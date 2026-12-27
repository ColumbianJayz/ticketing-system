import { parseShowId } from "./show-id.ts";

type ShowAvailabilityResponse = {
  statusCode: number;
  body:
    | { showId: number; asOf: string; unavailable: number[] }
    | { error: string };
};

export async function handleShowAvailability(
  rawShowId: string,
  showExists: (showId: number) => Promise<boolean>,
  getSoldSeatIds: (showId: number) => Promise<number[]>,
): Promise<ShowAvailabilityResponse> {
  const showId = parseShowId(rawShowId);
  if (showId === null) {
    return {
      statusCode: 400,
      body: { error: `Show id must be a positive integer, got: ${rawShowId}` },
    };
  }

  try {
    const asOf = new Date().toISOString();

    if (!(await showExists(showId))) {
      return { statusCode: 404, body: { error: `Show ${showId} was not found` } };
    }

    const unavailable = await getSoldSeatIds(showId);
    return { statusCode: 200, body: { showId, asOf, unavailable } };
  } catch (error) {
    console.error(`Failed to load availability for show ${showId}:`, error);
    return { statusCode: 500, body: { error: "Internal server error" } };
  }
}

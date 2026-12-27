import { parseShowId } from "./show-id.ts";

export type Seat = {
  id: number;
  section: string;
  row: string;
  seatNumber: string;
  priceCents: number;
};

type ShowSeatsResponse = {
  statusCode: number;
  body: { showId: number; seats: Seat[] } | { error: string };
};

export async function handleShowSeats(
  rawShowId: string,
  showExists: (showId: number) => Promise<boolean>,
  getShowSeats: (showId: number) => Promise<Seat[]>,
): Promise<ShowSeatsResponse> {
  const showId = parseShowId(rawShowId);
  if (showId === null) {
    return {
      statusCode: 400,
      body: { error: `Show id must be a positive integer, got: ${rawShowId}` },
    };
  }

  try {
    if (!(await showExists(showId))) {
      return { statusCode: 404, body: { error: `Show ${showId} was not found` } };
    }

    const seats = await getShowSeats(showId);
    return { statusCode: 200, body: { showId, seats } };
  } catch (error) {
    console.error(`Failed to load seats for show ${showId}:`, error);
    return { statusCode: 500, body: { error: "Internal server error" } };
  }
}

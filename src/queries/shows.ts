import { pool } from "../db.ts";
import type { Seat } from "../handlers/show-seats.ts";

type SeatRow = {
  id: string;
  section: string;
  row_label: string;
  seat_number: string;
  price_cents: number;
};

export async function showExists(showId: number): Promise<boolean> {
  const result = await pool.query("SELECT 1 FROM shows WHERE id = $1", [showId]);
  return result.rows.length > 0;
}

export async function getShowSeats(showId: number): Promise<Seat[]> {
  const result = await pool.query<SeatRow>(
    `SELECT
       show_seats.id,
       seats.section,
       seats.row_label,
       seats.seat_number,
       show_seats.price_cents
     FROM show_seats
     JOIN seats ON seats.id = show_seats.seat_id
     WHERE show_seats.show_id = $1
     ORDER BY
       seats.section LIKE 'F%' DESC,
       seats.section,
       seats.row_label,
       length(seats.seat_number),
       seats.seat_number`,
    [showId],
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    section: row.section,
    row: row.row_label,
    seatNumber: row.seat_number,
    priceCents: row.price_cents,
  }));
}

export async function getSoldSeatIds(showId: number): Promise<number[]> {
  const result = await pool.query<{ id: string }>(
    `SELECT id
     FROM show_seats
     WHERE show_id = $1 AND status = 'sold'
     ORDER BY id`,
    [showId],
  );

  return result.rows.map((row) => Number(row.id));
}

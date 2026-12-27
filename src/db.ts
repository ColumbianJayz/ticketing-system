import pg from "pg";
import { config } from "./config.ts";

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (error) => {
  console.error("Idle database connection failed:", error);
});

export async function checkDatabase(): Promise<void> {
  await pool.query("SELECT 1");
}

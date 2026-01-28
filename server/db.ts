import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.warn(
    "WARNING: DATABASE_URL is not set. Database functionality will be disabled, but the server will still start to serve the frontend.",
  );
}

// Create pool with dummy string if missing to prevent immediate crash, 
// actual DB calls will still fail but server stays up.
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://localhost/dummy"
});
export const db = drizzle(pool, { schema });

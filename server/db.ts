import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;
export const hasDb = !!connectionString;

export const pool = hasDb
  ? new Pool({ connectionString, max: 10 })
  : (undefined as unknown as pg.Pool);

export const db = hasDb ? drizzle(pool!, { schema }) : ({} as ReturnType<typeof drizzle>);

if (!hasDb) {
  console.log("[db] DATABASE_URL not set — running without database (history, license disabled)");
}

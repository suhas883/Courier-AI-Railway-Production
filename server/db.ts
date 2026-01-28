import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

export let pool: pg.Pool | undefined = undefined;
export let db: any;

if (process.env.DATABASE_URL) {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle(pool, { schema });
} else {
  console.warn(
    "WARNING: DATABASE_URL is not set. Database functionality is disabled. Server will still start.",
  );
  // No-op / Error Proxy for db
  db = new Proxy({}, {
    get(_, prop) {
      if (prop === "select" || prop === "insert" || prop === "update" || prop === "delete") {
        return () => {
          throw new Error(`Database error: Cannot perform ${String(prop)} because DATABASE_URL is missing.`);
        };
      }
      return undefined;
    }
  });
}

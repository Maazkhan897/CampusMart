import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql, type SQL } from "drizzle-orm";
const globalDb = globalThis as typeof globalThis & { campusPool?: Pool };
export const pool =
  globalDb.campusPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30000,
  });
globalDb.campusPool = pool;
export const db = drizzle(pool);
export async function rows<T extends Record<string, unknown>>(
  query: SQL,
): Promise<T[]> {
  const start = performance.now();
  try {
    return (await db.execute<T>(query)).rows as T[];
  } finally {
    const duration = Math.round(performance.now() - start);
    if (duration > 100)
      console.log(
        JSON.stringify({ event: "slow_query", duration_ms: duration }),
      );
  }
}
export { sql };

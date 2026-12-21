import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
const pg = new EmbeddedPostgres({
  databaseDir: ".pgdata",
  user: "campusmart",
  password: "campusmart",
  port: 15432,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});
if (!existsSync(".pgdata/PG_VERSION")) await pg.initialise();
await pg.start();
try {
  await pg.createDatabase("campusmart");
} catch (e) {
  if (!String(e).includes("already exists")) console.log(String(e));
}
console.log("PostgreSQL listening on 15432");
process.on("SIGINT", async () => {
  await pg.stop();
  process.exit(0);
});
setInterval(() => {}, 60000);


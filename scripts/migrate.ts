/** Creates the tables. The app also does this on first use, so running it is optional. */
import { getDb } from "../src/lib/server/db";

async function main() {
  await getDb();
  console.log("Database schema is up to date.");
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

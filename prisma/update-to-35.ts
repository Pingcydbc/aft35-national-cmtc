import { PrismaClient } from "@prisma/client";
import { migrateDatabase39To35 } from "../src/lib/migrate-35";

const prisma = new PrismaClient();
const skipIfOffline = process.argv.includes("--skip-if-offline");

async function main() {
  console.log("Updating existing database records from 39 to 35 (non-destructive)...");
  const count = await migrateDatabase39To35(prisma);
  console.log(`Database text update completed successfully (${count} records updated).`);
}

main()
  .catch((e) => {
    if (skipIfOffline) {
      console.warn(
        "Skipping DB 39->35 migration during build (database unreachable):",
        e instanceof Error ? e.message : String(e)
      );
      return;
    }
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import "@/load-env.js";

async function runProductionMigration() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });

    try {
        console.log(`\nDeploying production migrations...`);

        const db = drizzle(pool);
        await migrate(db, { migrationsFolder: "./src/database/migrations" });

        console.log(`\n✔ Production migrations deployed successfully.`);
    } catch (err) {
        console.error(`\nProduction migration failed:`, err);
    } finally {
        await pool.end();
    }
}

await runProductionMigration();

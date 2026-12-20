import { spawnSync } from "node:child_process";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import "@/load-env.js";

const configs = ["./drizzle.config.ts"];

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

try {
    for (const config of configs) {
        console.log(`\nGenerating migrations: ${config}`);

        const result = spawnSync("pnpm", ["exec", "drizzle-kit", "generate", `--config=${config}`], {
            encoding: "utf-8",
            stdio: ["inherit", "pipe", "pipe"],
        });

        if (result.error) {
            throw result.error;
        }

        if (result.stdout) {
            process.stdout.write(result.stdout);
        }

        if (result.stderr) {
            process.stderr.write(result.stderr);
        }

        if (result.status !== 0) {
            throw new Error(`Generate failed with exit code ${result.status ?? "unknown"}`);
        }

        console.log("\nRunning migrations...");

        await migrate(db, {
            migrationsFolder: "./src/database/migrations",
        });
    }

    console.log("\n✔ Migrations completed successfully.");
} catch (error) {
    console.error("\nMigration failed:", error);
    process.exitCode = 1;
} finally {
    await pool.end();
}

import { existsSync } from "node:fs";
import * as path from "node:path";
import { loadEnvFile } from "node:process";
import { Environment } from "./environment.js";

try {
    const environment = process.env.NODE_ENV || Environment.DEVELOPMENT;

    const envPaths = [`.env.${environment}`, ".env"];

    for (const envFile of envPaths) {
        const envPath = path.resolve(process.cwd(), envFile);

        if (existsSync(envPath)) {
            loadEnvFile(envPath);
            console.log(`Loaded environment file: ${envFile}`);
        }
    }
} catch (error: unknown) {
    console.log(error instanceof Error ? error.message : JSON.stringify(error));
}

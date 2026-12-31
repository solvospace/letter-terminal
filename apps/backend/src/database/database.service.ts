import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema/index.js";

@Injectable()
export default class DatabaseService {
    private readonly pool: Pool;
    private readonly query: NodePgDatabase<typeof schema>;

    constructor(private configService: ConfigService) {
        this.pool = new Pool({
            connectionString: this.configService.get<string>("database.url"),
        });

        this.query = drizzle(this.pool, { schema });
    }

    get relationalQuery() {
        return this.query.query;
    }

    async onModuleInit() {
        await this.pool.query("SELECT 1");
        console.log("\x1b[32m✔\x1b[0m Database connected!!");
    }

    async onApplicationShutdown() {
        await this.pool.end();
    }
}

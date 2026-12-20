import DatabaseModule from "./database/database.module.js";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

const environment = process.env.NODE_ENV || "development";

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: [`.env.${environment}`, ".env"],
            isGlobal: true,
        }),
        DatabaseModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}

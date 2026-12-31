import configuration from "./configuration.js";
import DatabaseModule from "./database/database.module.js";
import Integrations from "./integrations/integrations.module.js";
import Modules from "./modules/modules.module.js";
import CookieMiddleware from "./shared/middlewares/cookie.middleware.js";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { validate } from "./shared/validations/env.validation.js";
import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { minutes, seconds, ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";

const environment = process.env.NODE_ENV || "development";

@Module({
    imports: [
        ThrottlerModule.forRootAsync({
            useFactory: () => ({
                skipIf: () => process.env.DISABLE_THROTTLE === "true",
                throttlers: [
                    {
                        name: "short",
                        ttl: seconds(1),
                        limit: 3,
                    },
                    {
                        name: "medium",
                        ttl: seconds(10),
                        limit: 20,
                    },
                    {
                        name: "long",
                        ttl: minutes(1),
                        limit: 100,
                    },
                ],
            }),
        }),
        ConfigModule.forRoot({
            load: [configuration],
            envFilePath: [`.env.${environment}`, ".env"],
            validate,
            isGlobal: true,
        }),
        Modules,
        Integrations,
        DatabaseModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(CookieMiddleware).forRoutes("*path");
    }
}

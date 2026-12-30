import helmet from "helmet";
import { AppModule } from "./app.module.js";
import { HttpExceptionFilter } from "./shared/filters/http-exception.filter.js";
import { ResponseInterceptor } from "./shared/interceptors/response.interceptor.js";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { NodeAdapter, NestNodeApplication } from "@nestjs/platform-node";

async function bootstrap() {
    const app = await NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter(), {
        rawBody: true,
    });

    const configService = app.get(ConfigService);
    const bodyLimit = configService.get<string>("BODY_LIMIT") ?? "1mb";
    const port = configService.get<number>("PORT") || 3000;
    const localRegexValue = configService.get<string>("CORS_LOCAL_REGEX");
    const companyRegexOneValue = configService.get<string>("CORS_COMPANY_REGEX_ONE");
    const companyRegexTwoValue = configService.get<string>("CORS_COMPANY_REGEX_TWO");
    const allowedOrigins = configService.get<string>("ORIGINS");

    const localRegex = localRegexValue ? new RegExp(localRegexValue, "i") : null;
    const companyRegexOne = companyRegexOneValue ? new RegExp(companyRegexOneValue, "i") : null;
    const companyRegexTwo = companyRegexTwoValue ? new RegExp(companyRegexTwoValue, "i") : null;

    app.useBodyParser("json", {
        limit: bodyLimit,
    });

    app.useBodyParser("urlencoded", {
        limit: bodyLimit,
        extended: true,
    });

    app.use(
        helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    connectSrc: ["'self'", ...(process.env.LOCALHOST_URL ? [process.env.LOCALHOST_URL] : [])],
                },
            },
        }),
    );

    app.enableCors({
        origin: (origin, callback) => {
            if (!origin) {
                return callback(null, true);
            }

            if (
                localRegex?.test(origin) ||
                companyRegexOne?.test(origin) ||
                companyRegexTwo?.test(origin) ||
                allowedOrigins?.includes(origin)
            ) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"), false);
        },
        credentials: true,
    });

    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new ResponseInterceptor());

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    app.setGlobalPrefix("api");

    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: "1",
    });

    app.enableShutdownHooks();
    await app.listen(Number(port ?? 8081), "0.0.0.0");
}

await bootstrap();

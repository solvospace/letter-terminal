import HasherService from "../services/hasher.service.js";
import DatabaseService from "@/database/database.service.js";
import { AppRequest } from "../types/app-request.type.js";
import { refreshTokenTable } from "@/database/schema/index.js";
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { eq } from "drizzle-orm";

const sessionExpiredMessage = "Your session has expired. Please sign in again.";

@Injectable()
export class TokenVerification implements CanActivate {
    constructor(
        private readonly db: DatabaseService,
        private readonly hasher: HasherService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AppRequest>();

        const reply = context.switchToHttp().getResponse();

        const refreshToken = request.cookies?.refreshToken;

        if (!refreshToken) {
            throw new UnauthorizedException(sessionExpiredMessage);
        }

        try {
            const [tokenEntry] = await this.db.query
                .select()
                .from(refreshTokenTable)
                .where(eq(refreshTokenTable.tokenHash, refreshToken));

            if (!tokenEntry) {
                throw new UnauthorizedException(sessionExpiredMessage);
            }

            const isTokenValid = await this.hasher.verify(refreshToken, tokenEntry.tokenHash);

            if (!isTokenValid) {
                throw new UnauthorizedException(sessionExpiredMessage);
            }
        } catch {
            throw new UnauthorizedException(sessionExpiredMessage);
        }

        reply.header("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        reply.header("Pragma", "no-cache");
        reply.header("Expires", "0");

        return true;
    }
}

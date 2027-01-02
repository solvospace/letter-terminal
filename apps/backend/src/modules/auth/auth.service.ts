import crypto, { randomBytes } from "node:crypto";
import AccountVerificationMail from "./emails/account-verification.mail.js";
import PasswordResetMail from "./emails/password-reset.mail.js";
import DatabaseService from "@/database/database.service.js";
import HasherService from "@/shared/services/hasher.service.js";
import { tokenTable, resetCodeTable, userTable } from "@/database/schema/index.js";
import {
    Injectable,
    HttpStatus,
    ConflictException,
    UnprocessableEntityException,
    NotFoundException,
    UnauthorizedException,
    BadRequestException,
    Logger,
    InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpAdapterHost } from "@nestjs/core";
import { Mailer } from "@nestjs/mail";
import { NodeResponse } from "@nestjs/platform-node";
import { and, eq, gt } from "drizzle-orm";
import { inArray } from "drizzle-orm";
import type { SignUpProperties, SignInProperties } from "./auth.types.js";

const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none" as const,
    path: "/",
};

@Injectable()
export default class AuthenticationService {
    private readonly logger = new Logger(AuthenticationService.name);
    constructor(
        private readonly db: DatabaseService,
        private readonly mailer: Mailer,
        private readonly adapterHost: HttpAdapterHost,
        private readonly hasher: HasherService,
        private readonly configService: ConfigService,
    ) {}

    async signUp(properties: SignUpProperties) {
        const [existingUser] = await this.db.query.select().from(userTable).where(eq(userTable.email, properties.email));

        if (existingUser) {
            throw new ConflictException("Account already exists. Please sign in to proceed.");
        }

        const verificationCode = this.generateCode();
        const hashedPassword = await this.hasher.hash(properties.password);

        const [user] = await this.db.query
            .insert(userTable)
            .values({
                name: properties.name,
                email: properties.email,
                passwordHash: hashedPassword,
                verificationCodeHash: verificationCode,
            })
            .returning();

        if (user.id) {
            await this.sendAccountVerificationEmail(user.email, verificationCode);
        }

        return {
            message: "Verify your account. A verification code has been sent to you.",
            data: { verified: user.emailVerifiedAt ? true : false },
            status: HttpStatus.CREATED,
        };
    }

    async signIn(response: NodeResponse, properties: SignInProperties) {
        if (!properties.email) {
            throw new UnprocessableEntityException("Email is required.");
        }

        if (!properties.password) {
            throw new UnprocessableEntityException("Password is required.");
        }

        let foundUser;

        try {
            [foundUser] = await this.db.query.select().from(userTable).where(eq(userTable.email, properties.email));
        } catch (error: unknown) {
            console.log(error instanceof Error ? error.message : JSON.stringify(error));
        }

        if (!foundUser) {
            throw new UnprocessableEntityException("Incorrect email or password.");
        }

        const isMatch = await this.hasher.verify(properties.password, foundUser.passwordHash!);

        if (!isMatch) {
            throw new UnprocessableEntityException("Incorrect email or password.");
        }

        if (!foundUser.emailVerifiedAt) {
            return this.sendVerificationCode(response, foundUser.email, foundUser.id);
        }

        const tokens = await this.manageTokens(foundUser.id);

        this.clearAuthCookies(response);
        this.setAuthCookies(response, tokens);

        return {
            status: HttpStatus.OK,
            data: { verified: foundUser.emailVerifiedAt ? true : false },
            message: "Welcome back! Glad to see you again.",
        };
    }

    async sendVerificationCode(response: NodeResponse, email: string, userId?: string) {
        let localUserId = userId;

        if (!localUserId) {
            const [foundUser] = await this.db.query.select().from(userTable).where(eq(userTable.email, email));

            if (!foundUser) {
                throw new UnprocessableEntityException("Incorrect email.");
            }

            localUserId = foundUser.id;
        }

        const generatedCode = this.generateCode();
        const verificationCodeHash = await this.hasher.hash(generatedCode);
        const verificationCodeExpiresAt = new Date(
            Date.now() + this.configService.getOrThrow<number>("codes.verification.age")! * 60 * 1000,
        );

        await this.db.query
            .update(userTable)
            .set({
                verificationCodeHash,
                verificationCodeExpiresAt,
            })
            .where(eq(userTable.id, localUserId));

        await this.sendAccountVerificationEmail(email, generatedCode);

        this.clearAuthCookies(response);

        return {
            message: "A verification code has been sent to your email.",
            status: HttpStatus.OK,
        };
    }

    async verifyAccount(response: NodeResponse, { email, code }: Record<string, string>) {
        if (!email) {
            throw new UnprocessableEntityException("Email is required.");
        }

        if (!code) {
            throw new UnprocessableEntityException("Verification code is required.");
        }

        const [foundUser] = await this.db.query.select().from(userTable).where(eq(userTable.email, email));
        const isCodeValid = await this.hasher.verify(code, foundUser.verificationCodeHash!);

        if (!foundUser) {
            throw new NotFoundException("User doesn't exist.");
        }

        if (foundUser.emailVerifiedAt) {
            throw new ConflictException("Account is already verified.");
        }

        if (!isCodeValid) {
            throw new UnprocessableEntityException("Invalid verification code.");
        }

        if (new Date() > foundUser.verificationCodeExpiresAt!) {
            throw new UnauthorizedException("Verification code has expired.");
        }

        await this.db.query
            .update(userTable)
            .set({
                emailVerifiedAt: new Date(),
            })
            .where(eq(userTable.id, foundUser.id));

        const tokens = await this.manageTokens(foundUser.id);

        this.clearAuthCookies(response);
        this.setAuthCookies(response, tokens);

        return {
            status: HttpStatus.OK,
            message: "Account verified successfully.",
        };
    }

    async forgotPassword(email: string) {
        if (!email) {
            throw new UnprocessableEntityException("Email is required.");
        }

        const [foundUser] = await this.db.query.select().from(userTable).where(eq(userTable.email, email));

        const message = "If the email exists, a reset code has been sent.";

        if (!foundUser) {
            return {
                message,
                status: HttpStatus.OK,
            };
        }

        const resetCode = this.generateCode();
        const hashedCode = await this.hasher.hash(resetCode);

        await this.db.query.transaction(async (tx) => {
            await tx.delete(resetCodeTable).where(eq(resetCodeTable.userId, foundUser.id));
            await tx.insert(resetCodeTable).values({
                userId: foundUser.id,
                codeHash: hashedCode,
            });
        });

        await this.sendPasswordResetEmail(email, resetCode);

        return {
            message,
            status: HttpStatus.OK,
        };
    }

    async verifyResetCode(response: NodeResponse, properties: Record<string, string>) {
        const { resetCode, email } = properties;

        if (!resetCode?.trim()) {
            throw new UnprocessableEntityException("Reset code is required.");
        }

        if (!email?.trim()) {
            throw new UnprocessableEntityException("Email is required.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [foundUser] = await this.db.query
            .select({ id: userTable.id })
            .from(userTable)
            .where(eq(userTable.email, normalizedEmail))
            .limit(1);

        if (!foundUser) {
            throw new UnauthorizedException("Code is not valid.");
        }

        const now = new Date();

        const serverResetCodes = await this.db.query
            .select({
                id: resetCodeTable.id,
                codeHash: resetCodeTable.codeHash,
            })
            .from(resetCodeTable)
            .where(and(eq(resetCodeTable.userId, foundUser.id), gt(resetCodeTable.expiresAt, now)));

        if (serverResetCodes.length === 0) {
            throw new UnauthorizedException("Code is not valid.");
        }

        let matchedCodeId: string | null = null;

        for (const serverResetCode of serverResetCodes) {
            const isValid = await this.hasher.verify(resetCode, serverResetCode.codeHash);

            if (isValid) {
                matchedCodeId = serverResetCode.id;
                break;
            }
        }

        if (!matchedCodeId) {
            throw new UnauthorizedException("Code is not valid.");
        }

        const [deletedCode] = await this.db.query
            .delete(resetCodeTable)
            .where(and(eq(resetCodeTable.id, matchedCodeId), gt(resetCodeTable.expiresAt, new Date())))
            .returning({ id: resetCodeTable.id });

        if (!deletedCode) {
            throw new UnauthorizedException("Code is not valid.");
        }

        this.clearAuthCookies(response);

        return {
            message: "Verified!",
            status: HttpStatus.OK,
        };
    }

    async changePassword(response: NodeResponse, properties: Record<string, string>) {
        const { userId, password } = properties;

        if (!password) {
            throw new UnprocessableEntityException("Password is required.");
        }

        const [foundUser] = await this.db.query.select().from(userTable).where(eq(userTable.id, userId));

        if (!foundUser) {
            throw new NotFoundException("User doesn't exist.");
        }

        const hashedPassword = await this.hasher.hash(password);

        await this.db.query.update(userTable).set({ passwordHash: hashedPassword }).where(eq(userTable.id, foundUser.id));

        this.adapterHost.httpAdapter.clearCookie(response, "cpt");

        return {
            message: "Password updated successfully.",
            status: HttpStatus.OK,
        };
    }

    async signOut(response: NodeResponse, tokens: Record<string, string>) {
        const tokenValues = Object.values(tokens);

        const storedTokens = await this.db.relationalQuery.tokenTable.findMany({
            where: inArray(tokenTable.tokenHash, tokenValues),
            columns: {
                id: true,
            },
        });

        if (storedTokens.length === 0) {
            throw new UnauthorizedException("Please clear this site's cookies and sign in again.");
        }

        await this.db.query.delete(tokenTable).where(
            inArray(
                tokenTable.id,
                storedTokens.map((token) => token.id),
            ),
        );

        this.clearAuthCookies(response);

        return {
            message: "You have been logged out. Have a great day.",
            status: HttpStatus.OK,
        };
    }

    public async manageTokens(userId: string) {
        if (!userId) {
            throw new BadRequestException("User ID is missing.");
        }

        const accessTokenAge = this.configService.getOrThrow<number>("tokens.access.age") * 1000;
        const refreshTokenAge = this.configService.getOrThrow<number>("tokens.refresh.age") * 1000;

        const now = Date.now();

        const accessToken = randomBytes(32).toString("hex");
        const refreshToken = randomBytes(32).toString("hex");

        const [accessTokenHash, refreshTokenHash] = await Promise.all([
            this.hasher.hash(accessToken),
            this.hasher.hash(refreshToken),
        ]);

        await this.db.query.transaction(async (tx) => {
            await tx.insert(tokenTable).values([
                {
                    userId,
                    type: "access",
                    tokenHash: accessTokenHash,
                    expiresAt: new Date(now + accessTokenAge),
                },
                {
                    userId,
                    type: "refresh",
                    tokenHash: refreshTokenHash,
                    expiresAt: new Date(now + refreshTokenAge),
                },
            ]);
        });

        return {
            accessToken,
            refreshToken,
        };
    }

    private generateCode(length = 6) {
        const min = Math.pow(10, length - 1);
        const max = Math.pow(10, length);

        return crypto.randomInt(min, max).toString();
    }

    private async sendPasswordResetEmail(email: string, resetCode: string): Promise<void> {
        try {
            await this.mailer.send(PasswordResetMail, {
                to: email,
                data: {
                    toEmailAddress: email,
                    resetCode,
                },
            });
        } catch (error: unknown) {
            this.handleMailError(error);
        }
    }

    private async sendAccountVerificationEmail(email: string, verificationCode: string): Promise<void> {
        try {
            await this.mailer.send(AccountVerificationMail, {
                to: email,
                data: {
                    toEmailAddress: email,
                    verificationCode,
                },
            });
        } catch (error) {
            this.handleMailError(error);
        }
    }

    private handleMailError(error: unknown) {
        this.logger.error("Failed to send mail", (error instanceof Error && error.stack) ?? String(error));
        throw new InternalServerErrorException((error instanceof Error && error.message) ?? "Unable to send mail");
    }

    public setAuthCookies(response: NodeResponse, tokens: { accessToken: string; refreshToken: string }) {
        this.adapterHost.httpAdapter.setCookie(response, "accessToken", tokens.accessToken, {
            ...cookieOptions,
            maxAge: Number(this.configService.get<number>("tokens.access.age")),
        });

        this.adapterHost.httpAdapter.setCookie(response, "refreshToken", tokens.refreshToken, {
            ...cookieOptions,
            maxAge: Number(this.configService.get<number>("tokens.refresh.age")),
        });
    }

    public clearAuthCookies(response: NodeResponse) {
        this.adapterHost.httpAdapter.clearCookie(response, "accessToken");
        this.adapterHost.httpAdapter.clearCookie(response, "refreshToken");
    }
}

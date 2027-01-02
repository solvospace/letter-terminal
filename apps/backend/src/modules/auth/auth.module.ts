import AuthController from "./auth.controller.js";
import AuthenticationService from "./auth.service.js";
import AccountVerificationMail from "./emails/account-verification.mail.js";
import PasswordResetMail from "./emails/password-reset.mail.js";
import HasherService from "@/shared/services/hasher.service.js";
import { CaptchaGuard } from "../../shared/guards/captcha.guard.js";
import { CpTokenGuard } from "../../shared/guards/cp-token.guard.js";
import { TokenVerification } from "../../shared/guards/token-verification.guard.js";
import { PasswordHasher } from "@nestjs/authentication";
import { Module } from "@nestjs/common";

@Module({
    controllers: [AuthController],
    providers: [
        HasherService,
        PasswordHasher,
        AuthenticationService,
        CaptchaGuard,
        CpTokenGuard,
        TokenVerification,
        AccountVerificationMail,
        PasswordResetMail,
    ],
    exports: [AuthenticationService],
})
export default class AuthenticationModule {}

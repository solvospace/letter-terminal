import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NodeRequest } from "@nestjs/platform-node";
import { verify } from "hcaptcha";

@Injectable()
export class CaptchaGuard implements CanActivate {
    constructor(private configService: ConfigService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<NodeRequest>();
        const secretKey = this.configService.get<string>("security.captchaSecretKey");

        const captchaToken = request.body?.captchaToken ?? request.query?.captchaToken;

        if (typeof captchaToken !== "string" || !captchaToken || !secretKey) {
            throw new UnauthorizedException("Unauthorized.");
        }

        const result = await verify(secretKey, captchaToken);

        if (!result.success) {
            throw new UnauthorizedException("CAPTCHA verification failed.");
        }

        return true;
    }
}

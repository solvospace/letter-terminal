import UserService from "./users.service.js";
import { RenewToken } from "@/shared/guards/renew-token.guard.js";
import { TokenVerification } from "@/shared/guards/token-verification.guard.js";
import { Controller, Get, Req, UseGuards } from "@nestjs/common";
import type { AppRequest } from "@/shared/types/app-request.type.js";

@Controller("users")
@UseGuards(TokenVerification, RenewToken)
export default class UserController {
    constructor(private readonly userService: UserService) {}

    @Get("me")
    async userDetails(@Req() request: AppRequest) {
        const userId = request.userId;
        return await this.userService.retrieveUserDetails(userId);
    }
}

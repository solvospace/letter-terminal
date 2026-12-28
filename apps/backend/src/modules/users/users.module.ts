import AuthController from "./users.controller.js";
import AuthenticationService from "./users.service.js";
import { PasswordHasher } from "@nestjs/authentication";
import { Module } from "@nestjs/common";

@Module({
    controllers: [AuthController],
    providers: [PasswordHasher, AuthenticationService],
    exports: [AuthenticationService],
})
export default class AuthenticationModule {}

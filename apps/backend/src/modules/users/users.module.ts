import UserController from "./users.controller.js";
import UserService from "./users.service.js";
import { Module } from "@nestjs/common";

@Module({
    controllers: [UserController],
    providers: [UserService],
})
export default class UserModule {}

import AuthenticationModule from "./auth/auth.module.js";
import GithubModule from "./github/github.module.js";
import UsersModule from "./users/users.module.js";
import { Module } from "@nestjs/common";

@Module({
    imports: [GithubModule, AuthenticationModule, UsersModule],
})
export default class Modules {}

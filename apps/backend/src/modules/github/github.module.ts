import GithubController from "./github.controller.js";
import { Module } from "@nestjs/common";

@Module({
    controllers: [GithubController],
})
export default class GithubModule {}

import { Controller, Get } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Controller("github")
export default class GithubController {
    constructor(private configService: ConfigService) {}

    @Get("repo-stars")
    async getRepoStars() {
        const token = this.configService.get<string>("GITHUB_TOKEN");
        const response = await fetch("https://api.github.com/repos/solvospace/letter-terminal", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
            },
        });

        if (!response.ok) {
            throw new Error(`${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        return { data: { count: data.stargazers_count } };
    }
}

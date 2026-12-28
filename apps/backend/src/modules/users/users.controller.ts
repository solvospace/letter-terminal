import AuthenticationService from "./users.service.js";
import { Controller } from "@nestjs/common";

@Controller("auth")
export default class AuthController {
    constructor(private readonly authService: AuthenticationService) {}
}

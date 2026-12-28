import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export default class AuthenticationService {
    private readonly logger = new Logger(AuthenticationService.name);
    constructor() {}
}

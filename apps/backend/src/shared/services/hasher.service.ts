import { PasswordHasher } from "@nestjs/authentication";
import { Injectable } from "@nestjs/common";

@Injectable()
export default class HasherService {
    constructor(private readonly passwordHasher: PasswordHasher) {}

    public async hash(password: string): Promise<string> {
        return this.passwordHasher.hash(password);
    }

    public async verify(password: string, storedHash: string | undefined): Promise<boolean> {
        return this.passwordHasher.verify(password, storedHash);
    }
}

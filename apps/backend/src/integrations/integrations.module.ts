import MailModule from "../integrations/mail/mail.module.js";
import { Module } from "@nestjs/common";

@Module({
    imports: [MailModule],
})
export default class Integrations {}

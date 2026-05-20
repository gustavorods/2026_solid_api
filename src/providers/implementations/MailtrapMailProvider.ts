import Mail from "nodemailer/lib/mailer/index.js";
import { IMailProvider, IMessage } from "../IMailProvider.js";
import nodemailer from "nodemailer"

export class MailtrapMailProvider implements IMailProvider {
    private transporter: Mail

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: "YOUR_HOST",
            port: 2525,
            auth: {
                user: "YOUR_USER",
                pass: "YOUR_PASS"
            }
        })
    }

    async sendMail(message: IMessage): Promise<void> {
        await this.transporter.sendMail({
            to: {
                name: message.to.name,
                address: message.to.email
            },
            from: {
                name: message.from.name,
                address: message.from.email
            },
            subject: message.subject,
            html: message.body
        })
    }
} 
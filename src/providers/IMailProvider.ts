interface IAddress {
    email: string;
    name: string; 
}

export interface IMessage { 
    to: IAddress;
    subject: string;
    body: string;
    from: IAddress;
}

export interface IMailProvider {
    sendMail(message: IMessage): Promise<void>;
}
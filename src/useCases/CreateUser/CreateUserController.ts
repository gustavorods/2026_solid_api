import { Request, Response } from "express";
import { CreateUserUseCase } from "./CreateUserUseCase.js";

export class CreateUserController {
    constructor(
        private createUserUseCase: CreateUserUseCase,
    ) {}

    async handle(request: Request, response: Response): Promise<Response> {
        const { name, email, password } = request.body; 

        try {
            await this.createUserUseCase.execute({
                name,
                email,
                password,
            });

            return response.status(200).send();
        } catch (err) {
            if (err instanceof Error) {
                return response.status(401).json({
                    message: err.message
                });
            }

            return response.status(500).json({
                message: "Unexpected error."
            });
        }
    }
}
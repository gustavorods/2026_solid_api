import { MailtrapMailProvider } from "../../providers/implementations/MailtrapMailProvider.js";
import { PostgresUsersRepository } from "../../repositories/implementations/PostgresUsersRepository.js";
import { CreateUserController } from "./CreateUserController.js";
import { CreateUserUseCase } from "./CreateUserUseCase.js";

const mailtrapMailProvider = new MailtrapMailProvider()
const postgresUsersRepository = new PostgresUsersRepository()

const createUserUseCase = ( new CreateUserUseCase(
    postgresUsersRepository, 
    mailtrapMailProvider)
)

const createUserController = new CreateUserController(
    createUserUseCase
)

export { createUserUseCase, createUserController }
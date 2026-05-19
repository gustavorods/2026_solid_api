import { User } from "../../entities/User.js";
import { IMailProvider } from "../../providers/IMailProvider.js";
import { iUsersRepostiory } from "../../repositories/IUsersRepository.js";
import { ICreateUserRequestDTO } from "./CreateUserDTO.js";

export class CreateUserUseCase {
    
    constructor(
        private usersRepository: iUsersRepostiory,
        private mailProvider: IMailProvider,
    ) {
        
    }
  
    async execute(data: ICreateUserRequestDTO) {
        const userAlreadyExists = await this.usersRepository.findByEmail(data.email);

        if (userAlreadyExists) {
            throw new Error("User already exists");
        }

        const user = new User(data);

        await this.usersRepository.save(user);  

        await this.mailProvider.sendMail({
            to: {
                name: data.name,
                email: data.email,
            },
            from: {
                name: "Solid API",
                email: "solid@api.com",
            },
            subject: "Welcome to Solid API",
            body: `Hello ${data.name}, welcome to Solid API!`,
        }
        ) 
     }
}
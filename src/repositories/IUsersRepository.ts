import { User } from "../entities/User.js";

export interface iUsersRepostiory { 
    findByEmail(email: string): Promise<User>;
    save(user: User): Promise<void>;
}
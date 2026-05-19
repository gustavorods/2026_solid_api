# SOLID API 
#### Tagline: Project focused on applying SOLID principles.
 
## Description
This project simulates a user registration system using a fictional **PostgreSQL** database and email sending with **Nodemailer** and **Mailtrap.** 

The main purpose of the project is to demonstrate how **SOLID principles** can be applied in practice, while also introducing a simple "**Package by Feature**" architecture approach.

**Features:**
- Save users in the database
- Send welcome emails

## Intallation
```bash
git clone <repository_url>
cd <project_folder>
yarn install
```

## Usage
```bash
yarn dev
```

## How the concepts are applied
<details>  
<summary>Click to expand</summary>  

### `MailtrapMailProvider.ts``
```typescript
import Mail from "nodemailer/lib/mailer/index.js";
import { IMailProvider, IMessage } from "../IMailProvider.js";
import nodemailer from "nodemailer"

export class MailtrapMailProvider implements IMailProvider {
    private transporter: Mail

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: "sandbox.smtp.mailtrap.io",
            port: 2525,
            auth: {
                user: "e0160016be83fa",
                pass: "c6b123cb897f59"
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
```

## Concepts:

### S — Single Responsibility Principle (SRP)

The `CreateUserUseCase` class has only one responsibility:
- create users.

It does not:
- access the database directly,
- send emails,
- validate JWTs,
- configure routes,
- handle HTTP requests.

All these responsibilities are separated into other layers/classes.

If the business rules for user creation change, this class is the one that should be modified.

---

### L — Liskov Substitution Principle (LSP)

```typescript
private usersRepository: iUsersRepository
```

Here, the code depends on an abstraction (`iUsersRepository`).

This allows different implementations to be replaced without breaking the application behavior:

- MongoDB
- PostgreSQL
- MySQL
- In-memory repository (`InMemoryUsersRepository`)

As long as all implementations respect the interface contract.

Example:
```typescript
findByEmail(email: string): Promise<User>
save(user: User): Promise<void>
```

If a new implementation changes the expected behavior defined by the contract, it violates the Liskov Principle.

The important point of LSP is not simply “changing databases”, but:

> derived objects must be replaceable for their abstractions without breaking the system.

---

### D — Dependency Inversion Principle (DIP)
```typescript
constructor(
    private usersRepository: iUsersRepository
)
```

`CreateUserUseCase` does not depend on a concrete implementation.

❌ Wrong:

```typescript
private usersRepository = new PostgresUsersRepository()
```

✅ Correct:
```typescript
private usersRepository: iUsersRepository
```

This way, the high-level module (`CreateUserUseCase`) depends only on abstractions.

The responsibility of deciding which repository implementation will be used belongs to the application's composition layer.

**Example:**

```typescript
const usersRepository = new PostgresUsersRepository();

const createUserUseCase = new CreateUserUseCase(usersRepository);
```

This reduces coupling and improves:

- testing,
- database replacement,
- maintenance,
- scalability.

---

### O — Open/Closed Principle (OCP) — partially applied
The code is open for extension but closed for modification.

For example, you can create new repository implementations:

```typescript
class MongoUsersRepository
class PrismaUsersRepository
```

without modifying `CreateUserUseCase`.

Because it works with abstractions.

---

### I — Interface Segregation Principle (ISP)
It depends on how the iUsersRepository interface is designed.

If it contains only methods related to users:

```typescript
findByEmail()
save()
```

then ISP is being respected.

But if it looked like this:

```typescript
interface IRepository {
   saveUser()
   saveProduct()
   saveOrder()
   generateReport()
}
```

then it would violate ISP because classes would be forced to implement methods that may not make sense for them.
  
</details>
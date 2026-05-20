# SOLID API 
#### Tagline: Project focused on applying SOLID principles.

## Language 

- [🇺🇸 English](#solid-api)
- [🇧🇷 Portuguese](./README_PORTUGUESE.md)
- [🇪🇸 Spanish](./README_SPANISH.md)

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
<summary>How was this applied in MailtrapMailProvider.ts</summary>  

### `MailtrapMailProvider.ts`
```typescript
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
                pass: "YOUR_PASSWORD"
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

**Example:**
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

<details>
  <summary>How was this applied in CreateUserCase.ts</summary>

## `CreateUserCase.ts`
```typescript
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
        });
     }
}
```

## Concepts:

### S — Single Responsibility Principle (SRP)
The `CreateUserUseCase` class has a single business responsibility:

- handle the user creation flow.

Even though it performs multiple actions, they are all part of the same use case:

- validate if the user already exists,
- create the user,
- save the user,
- send a welcome email.

The class does not:

- know how the database works,
- know how emails are sent internally,
- handle HTTP requests,
- manage routes or controllers.

Each responsibility is delegated to specialized layers.

---

### O — Open/Closed Principle (OCP)

The code is open for extension but closed for modification.

For example, you can extend the application by creating new implementations:

```typescript.ts
class MongoUsersRepository
class PrismaUsersRepository
class GmailMailProvider
class SESMailProvider
```

without changing the `CreateUserUseCase`.

Because the class depends on abstractions instead of concrete implementations.

---

### L — Liskov Substitution Principle (LSP)

```typescript
private usersRepository: iUsersRepository,
private mailProvider: IMailProvider,
```

Any class that respects these contracts can replace the current implementation without breaking the system.

**Examples:**

```typescript
new PostgresUsersRepository()
new MongoUsersRepository()
```

or:

```typescript
new MailtrapMailProvider()
new GmailMailProvider()
```

As long as they implement the expected behavior defined by the interfaces.

The important part of LSP is:

> implementations must be interchangeable without affecting application correctness.

---

### I — Interface Segregation Principle (ISP)

The interfaces are small and focused.

**Example:**

```typescript
interface IMailProvider {
   sendMail(): Promise<void>
}
```

and:

```typescript
interface iUsersRepository {
   findByEmail()
   save()
}
```

Each interface exposes only the methods necessary for that responsibility.

This avoids forcing classes to implement unrelated methods.

A bad example would be:

```typescript
interface IService {
   sendMail()
   saveUser()
   generateReport()
   uploadImage()
}
```

That would violate ISP because classes would depend on methods they do not use.

---

### D — Dependency Inversion Principle (DIP)
```typescript
constructor(
    private usersRepository: iUsersRepostiory,
    private mailProvider: IMailProvider,
)
```

The high-level module (`CreateUserUseCase`) does not depend on low-level implementations.

It depends only on abstractions.

❌ Wrong:

```typescript
private usersRepository = new PostgresUsersRepository()
private mailProvider = new MailtrapMailProvider()
```

✅ Correct:

```typescript
private usersRepository: iUsersRepository
private mailProvider: IMailProvider
```

This makes the application:

- less coupled,
- easier to test,
- easier to maintain,
- easier to scale.

The concrete implementations are injected externally:

```typescript
const usersRepository = new PostgresUsersRepository();
const mailProvider = new MailtrapMailProvider();

const createUserUseCase = new CreateUserUseCase(
    usersRepository,
    mailProvider
);
```

This is the core idea of DIP:

> “Depend on abstractions, not concretions.”

</details>

<details>
  <summary>How was this applied in CreateUserController.ts</summary>

## `CreateUserController.ts`
```typescript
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
```

## Concepts:

### S — Single Responsibility Principle (SRP)

The `CreateUserController` has only one responsibility:

- handle the HTTP request/response flow for user creation.

Its responsibilities are:

- receive request data,
- call the use case,
- return an HTTP response,
- handle HTTP errors.

It does not:

- contain business rules,
- access the database,
- send emails,
- validate repository logic.

All business logic is delegated to `CreateUserUseCase`.

This keeps the controller thin and focused only on transport layer concerns.

---

### O — Open/Closed Principle (OCP)

The controller is open for extension but closed for modification.

For example, you could:

- add middleware,
- create another controller,
- change the use case implementation,

without modifying the controller structure itself.

**Example:**

```typescript
class CreateAdminUserUseCase
class CreateCustomerUserUseCase
```

The controller can work with any compatible use case structure.

---

### L — Liskov Substitution Principle (LSP)

```typescript
private createUserUseCase: CreateUserUseCase
```

This is not a perfect LSP example because the controller depends directly on a concrete class instead of an abstraction/interface.

A more SOLID-friendly approach would be:

```typescript
private createUserUseCase: ICreateUserUseCase
```

That way, different implementations could replace each other without breaking the controller.

**Example:**

```typescript
class CreateUserUseCase
class MockCreateUserUseCase
class CreateUserUseCaseCached
```

All could be substituted safely if they respected the same contract.

Right now, LSP is only partially applied.

---

### I — Interface Segregation Principle (ISP)

ISP is not strongly visible here because the controller does not implement interfaces.

However, the controller interacts with a very focused dependency:

```typescript
createUserUseCase.execute()
```

Instead of depending on a huge service with unrelated methods.

That already helps keep responsibilities separated.

---

### D — Dependency Inversion Principle (DIP)
```typescript
constructor(
    private createUserUseCase: CreateUserUseCase,
) {}
```

Dependency Injection is being applied because the dependency is injected through the constructor.

However, this is only a partial DIP implementation because the controller still depends on a concrete class:

```typescript
CreateUserUseCase
```

instead of an abstraction/interface.

A stronger DIP approach would be:

```typescript
interface ICreateUserUseCase {
   execute(data: ICreateUserRequestDTO): Promise<void>
}
```

Then:

```typescript
private createUserUseCase: ICreateUserUseCase
```

This would reduce coupling even more and improve:

- testing,
- scalability,
- mocking,
- maintainability.

</details>

## License
This project is licensed under the MIT License.

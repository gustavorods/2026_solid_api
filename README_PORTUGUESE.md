# SOLID API 
#### Tagline: Projeto focado na aplicação dos princípios SOLID.

## Descrição
Este projeto simula um sistema de registro de usuários usando um banco de dados fictício **PostgreSQL** e envio de emails com **Nodemailer** e **Mailtrap.** 

O principal objetivo do projeto é demonstrar como os **princípios SOLID** podem ser aplicados na prática, enquanto também introduz uma abordagem simples de arquitetura "**Package by Feature**".

**Funcionalidades:**
- Salvar usuários no banco de dados
- Enviar emails de boas-vindas

## Instalação
```bash
git clone <repository_url>
cd <project_folder>
yarn install
```

## Uso
```bash
yarn dev
```

## Como os conceitos foram aplicados
<details>  
<summary>Como foi aplicado em MailtrapMailProvider.ts</summary>  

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

## Conceitos:

### S — Princípio da Responsabilidade Única (SRP)

A classe `CreateUserUseCase` tem apenas uma responsabilidade:
- criar usuários.

Ela não:
- acessa o banco de dados diretamente,
- envia emails,
- valida JWTs,
- configura rotas,
- lida com requisições HTTP.

Todas essas responsabilidades são separadas em outras camadas/classes.

Se as regras de negócio para criação de usuários mudarem, esta classe é a que deve ser modificada.

---

### L — Princípio da Substituição de Liskov (LSP)

```typescript
private usersRepository: iUsersRepository
```

Aqui, o código depende de uma abstração (`iUsersRepository`).

Isso permite que diferentes implementações sejam substituídas sem quebrar o comportamento da aplicação:

- MongoDB
- PostgreSQL
- MySQL
- Repositório em memória (`InMemoryUsersRepository`)

Desde que todas as implementações respeitem o contrato da interface.

**Exemplo:**
```typescript
findByEmail(email: string): Promise<User>
save(user: User): Promise<void>
```

Se uma nova implementação muda o comportamento esperado definido pelo contrato, viola o Princípio de Liskov.

O ponto importante do LSP não é simplesmente "trocar de banco de dados", mas:

> objetos derivados devem ser substituíveis por suas abstrações sem quebrar o sistema.

---

### D — Princípio da Inversão de Dependência (DIP)
```typescript
constructor(
    private usersRepository: iUsersRepository
)
```

`CreateUserUseCase` não depende de uma implementação concreta.

❌ Errado:

```typescript
private usersRepository = new PostgresUsersRepository()
```

✅ Correto:
```typescript
private usersRepository: iUsersRepository
```

Desta forma, o módulo de alto nível (`CreateUserUseCase`) depende apenas de abstrações.

A responsabilidade de decidir qual implementação de repositório será usada pertence à camada de composição da aplicação.

**Exemplo:**

```typescript
const usersRepository = new PostgresUsersRepository();

const createUserUseCase = new CreateUserUseCase(usersRepository);
```

Isso reduz o acoplamento e melhora:

- testes,
- substituição de banco de dados,
- manutenção,
- escalabilidade.

---

### O — Princípio Aberto/Fechado (OCP) — parcialmente aplicado
O código está aberto para extensão mas fechado para modificação.

Por exemplo, você pode criar novas implementações de repositório:

```typescript
class MongoUsersRepository
class PrismaUsersRepository
```

sem modificar `CreateUserUseCase`.

Porque funciona com abstrações.

---

### I — Princípio da Segregação de Interface (ISP)
Depende de como a interface iUsersRepository é projetada.

Se contiver apenas métodos relacionados a usuários:

```typescript
findByEmail()
save()
```

então ISP está sendo respeitado.

Mas se fosse assim:

```typescript
interface IRepository {
   saveUser()
   saveProduct()
   saveOrder()
   generateReport()
}
```

então violaria ISP porque as classes seriam forçadas a implementar métodos que podem não fazer sentido para elas.
  
</details>

<details>
  <summary>Como foi aplicado em CreateUserCase.ts</summary>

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

## Conceitos:

### S — Princípio da Responsabilidade Única (SRP)
A classe `CreateUserUseCase` tem uma única responsabilidade de negócio:

- lidar com o fluxo de criação de usuário.

Embora realize múltiplas ações, todas fazem parte do mesmo caso de uso:

- validar se o usuário já existe,
- criar o usuário,
- salvar o usuário,
- enviar um email de boas-vindas.

A classe não:

- sabe como o banco de dados funciona,
- sabe como os emails são enviados internamente,
- lida com requisições HTTP,
- gerencia rotas ou controladores.

Cada responsabilidade é delegada a camadas especializadas.

---

### O — Princípio Aberto/Fechado (OCP)

O código está aberto para extensão mas fechado para modificação.

Por exemplo, você pode estender a aplicação criando novas implementações:

```typescript.ts
class MongoUsersRepository
class PrismaUsersRepository
class GmailMailProvider
class SESMailProvider
```

sem alterar o `CreateUserUseCase`.

Porque a classe depende de abstrações em vez de implementações concretas.

---

### L — Princípio da Substituição de Liskov (LSP)

```typescript
private usersRepository: iUsersRepository,
private mailProvider: IMailProvider,
```

Qualquer classe que respeite esses contratos pode substituir a implementação atual sem quebrar o sistema.

**Exemplos:**

```typescript
new PostgresUsersRepository()
new MongoUsersRepository()
```

ou:

```typescript
new MailtrapMailProvider()
new GmailMailProvider()
```

Desde que implementem o comportamento esperado definido pelas interfaces.

A parte importante do LSP é:

> implementações devem ser intercambiáveis sem afetar a correção da aplicação.

---

### I — Princípio da Segregação de Interface (ISP)

As interfaces são pequenas e focadas.

**Exemplo:**

```typescript
interface IMailProvider {
   sendMail(): Promise<void>
}
```

e:

```typescript
interface iUsersRepository {
   findByEmail()
   save()
}
```

Cada interface expõe apenas os métodos necessários para essa responsabilidade.

Isso evita forçar classes a implementar métodos não relacionados.

Um exemplo ruim seria:

```typescript
interface IService {
   sendMail()
   saveUser()
   generateReport()
   uploadImage()
}
```

Isso violaria ISP porque as classes dependeriam de métodos que não usam.

---

### D — Princípio da Inversão de Dependência (DIP)
```typescript
constructor(
    private usersRepository: iUsersRepostiory,
    private mailProvider: IMailProvider,
)
```

O módulo de alto nível (`CreateUserUseCase`) não depende de implementações de baixo nível.

Depende apenas de abstrações.

❌ Errado:

```typescript
private usersRepository = new PostgresUsersRepository()
private mailProvider = new MailtrapMailProvider()
```

✅ Correto:

```typescript
private usersRepository: iUsersRepository
private mailProvider: IMailProvider
```

Isso torna a aplicação:

- menos acoplada,
- mais fácil de testar,
- mais fácil de manter,
- mais fácil de escalar.

As implementações concretas são injetadas externamente:

```typescript
const usersRepository = new PostgresUsersRepository();
const mailProvider = new MailtrapMailProvider();

const createUserUseCase = new CreateUserUseCase(
    usersRepository,
    mailProvider
);
```

Esta é a ideia central do DIP:

> "Dependa de abstrações, não de implementações concretas."

</details>

<details>
  <summary>Como foi aplicado em CreateUserController.ts</summary>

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

## Conceitos:

### S — Princípio da Responsabilidade Única (SRP)

O `CreateUserController` tem apenas uma responsabilidade:

- lidar com o fluxo de requisição/resposta HTTP para criação de usuário.

Suas responsabilidades são:

- receber dados da requisição,
- chamar o caso de uso,
- retornar uma resposta HTTP,
- lidar com erros HTTP.

Ele não:

- contém regras de negócio,
- acessa o banco de dados,
- envia emails,
- valida lógica de repositório.

Toda a lógica de negócio é delegada ao `CreateUserUseCase`.

Isso mantém o controlador fino e focado apenas em preocupações da camada de transporte.

---

### O — Princípio Aberto/Fechado (OCP)

O controlador está aberto para extensão mas fechado para modificação.

Por exemplo, você poderia:

- adicionar middleware,
- criar outro controlador,
- alterar a implementação do caso de uso,

sem modificar a estrutura do controlador em si.

**Exemplo:**

```typescript
class CreateAdminUserUseCase
class CreateCustomerUserUseCase
```

O controlador pode funcionar com qualquer estrutura de caso de uso compatível.

---

### L — Princípio da Substituição de Liskov (LSP)

```typescript
private createUserUseCase: CreateUserUseCase
```

Este não é um exemplo perfeito de LSP porque o controlador depende diretamente de uma classe concreta em vez de uma abstração/interface.

Uma abordagem mais amigável ao SOLID seria:

```typescript
private createUserUseCase: ICreateUserUseCase
```

Dessa forma, diferentes implementações poderiam se substituir mutuamente sem quebrar o controlador.

**Exemplo:**

```typescript
class CreateUserUseCase
class MockCreateUserUseCase
class CreateUserUseCaseCached
```

Todos poderiam ser substituídos com segurança se respeitassem o mesmo contrato.

Neste momento, LSP é apenas parcialmente aplicado.

---

### I — Princípio da Segregação de Interface (ISP)

ISP não é fortemente visível aqui porque o controlador não implementa interfaces.

No entanto, o controlador interage com uma dependência muito focada:

```typescript
createUserUseCase.execute()
```

Em vez de depender de um grande serviço com métodos não relacionados.

Isso já ajuda a manter as responsabilidades separadas.

---

### D — Princípio da Inversão de Dependência (DIP)
```typescript
constructor(
    private createUserUseCase: CreateUserUseCase,
) {}
```

A Injeção de Dependência está sendo aplicada porque a dependência é injetada através do construtor.

No entanto, esta é apenas uma implementação parcial do DIP porque o controlador ainda depende de uma classe concreta:

```typescript
CreateUserUseCase
```

em vez de uma abstração/interface.

Uma abordagem de DIP mais forte seria:

```typescript
interface ICreateUserUseCase {
   execute(data: ICreateUserRequestDTO): Promise<void>
}
```

Então:

```typescript
private createUserUseCase: ICreateUserUseCase
```

Isso reduziria o acoplamento ainda mais e melhoraria:

- testes,
- escalabilidade,
- mock,
- manutenibilidade.

</details>

## Licença
Este projeto está licenciado sob a Licença MIT.
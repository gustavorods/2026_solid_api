# SOLID API 
#### Eslogan: Proyecto enfocado en la aplicación de los principios SOLID.
 
## Descripción
Este proyecto simula un sistema de registro de usuarios utilizando una base de datos ficticia **PostgreSQL** y envío de correos electrónicos con **Nodemailer** y **Mailtrap.**

El objetivo principal del proyecto es demostrar cómo los **principios SOLID** pueden aplicarse en la práctica, mientras también introduce un enfoque simple de arquitectura "**Package by Feature**".

**Funcionalidades:**
- Guardar usuarios en la base de datos
- Enviar correos electrónicos de bienvenida

## Instalación
```bash
git clone <repository_url>
cd <project_folder>
yarn install
```

## Uso
```bash
yarn dev
```

## Cómo se aplicaron los conceptos
<details>  
<summary>Cómo se aplicó en MailtrapMailProvider.ts</summary>  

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

## Conceptos:

### S — Principio de Responsabilidad Única (SRP)

La clase `CreateUserUseCase` tiene solo una responsabilidad:
- crear usuarios.

No:
- accede directamente a la base de datos,
- envía correos electrónicos,
- valida JWTs,
- configura rutas,
- maneja solicitudes HTTP.

Todas estas responsabilidades están separadas en otras capas/clases.

Si las reglas de negocio para la creación de usuarios cambian, esta es la clase que debe modificarse.

---

### L — Principio de Sustitución de Liskov (LSP)

```typescript
private usersRepository: iUsersRepository
```

Aquí, el código depende de una abstracción (`iUsersRepository`).

Esto permite que diferentes implementaciones se sustituyan sin romper el comportamiento de la aplicación:

- MongoDB
- PostgreSQL
- MySQL
- Repositorio en memoria (`InMemoryUsersRepository`)

Siempre que todas las implementaciones respeten el contrato de la interfaz.

**Ejemplo:**
```typescript
findByEmail(email: string): Promise<User>
save(user: User): Promise<void>
```

Si una nueva implementación cambia el comportamiento esperado definido por el contrato, viola el Principio de Liskov.

El punto importante del LSP no es simplemente "cambiar de base de datos", sino:

> los objetos derivados deben ser sustituibles por sus abstracciones sin romper el sistema.

---

### D — Principio de Inversión de Dependencia (DIP)
```typescript
constructor(
    private usersRepository: iUsersRepository
)
```

`CreateUserUseCase` no depende de una implementación concreta.

❌ Incorrecto:

```typescript
private usersRepository = new PostgresUsersRepository()
```

✅ Correcto:
```typescript
private usersRepository: iUsersRepository
```

De esta manera, el módulo de alto nivel (`CreateUserUseCase`) depende solo de abstracciones.

La responsabilidad de decidir qué implementación de repositorio se usará pertenece a la capa de composición de la aplicación.

**Ejemplo:**

```typescript
const usersRepository = new PostgresUsersRepository();

const createUserUseCase = new CreateUserUseCase(usersRepository);
```

Esto reduce el acoplamiento y mejora:

- pruebas,
- sustitución de base de datos,
- mantenimiento,
- escalabilidad.

---

### O — Principio Abierto/Cerrado (OCP) — aplicación parcial
El código está abierto para extensión pero cerrado para modificación.

Por ejemplo, puede crear nuevas implementaciones de repositorio:

```typescript
class MongoUsersRepository
class PrismaUsersRepository
```

sin modificar `CreateUserUseCase`.

Porque funciona con abstracciones.

---

### I — Principio de Segregación de Interfaz (ISP)
Depende de cómo esté diseñada la interfaz iUsersRepository.

Si contiene solo métodos relacionados con usuarios:

```typescript
findByEmail()
save()
```

entonces se está respetando ISP.

Pero si fuera así:

```typescript
interface IRepository {
   saveUser()
   saveProduct()
   saveOrder()
   generateReport()
}
```

entonces violaría ISP porque las clases estarían obligadas a implementar métodos que pueden no tener sentido para ellas.
  
</details>

<details>
  <summary>Cómo se aplicó en CreateUserCase.ts</summary>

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

## Conceptos:

### S — Principio de Responsabilidad Única (SRP)
La clase `CreateUserUseCase` tiene una única responsabilidad de negocio:

- manejar el flujo de creación de usuario.

Aunque realiza múltiples acciones, todas forman parte del mismo caso de uso:

- validar si el usuario ya existe,
- crear el usuario,
- guardar el usuario,
- enviar un correo electrónico de bienvenida.

La clase no:

- sabe cómo funciona la base de datos,
- sabe cómo se envían los correos internamente,
- maneja solicitudes HTTP,
- gestiona rutas o controladores.

Cada responsabilidad se delega a capas especializadas.

---

### O — Principio Abierto/Cerrado (OCP)

El código está abierto para extensión pero cerrado para modificación.

Por ejemplo, puede extender la aplicación creando nuevas implementaciones:

```typescript.ts
class MongoUsersRepository
class PrismaUsersRepository
class GmailMailProvider
class SESMailProvider
```

sin alterar el `CreateUserUseCase`.

Porque la clase depende de abstracciones en lugar de implementaciones concretas.

---

### L — Principio de Sustitución de Liskov (LSP)

```typescript
private usersRepository: iUsersRepository,
private mailProvider: IMailProvider,
```

Cualquier clase que respete estos contratos puede sustituir la implementación actual sin romper el sistema.

**Ejemplos:**

```typescript
new PostgresUsersRepository()
new MongoUsersRepository()
```

o:

```typescript
new MailtrapMailProvider()
new GmailMailProvider()
```

Siempre que implementen el comportamiento esperado definido por las interfaces.

La parte importante del LSP es:

> las implementaciones deben ser intercambiables sin afectar la corrección de la aplicación.

---

### I — Principio de Segregación de Interfaz (ISP)

Las interfaces son pequeñas y enfocadas.

**Ejemplo:**

```typescript
interface IMailProvider {
   sendMail(): Promise<void>
}
```

y:

```typescript
interface iUsersRepository {
   findByEmail()
   save()
}
```

Cada interfaz expone solo los métodos necesarios para esa responsabilidad.

Esto evita obligar a las clases a implementar métodos no relacionados.

Un ejemplo malo sería:

```typescript
interface IService {
   sendMail()
   saveUser()
   generateReport()
   uploadImage()
}
```

Esto violaría ISP porque las clases dependerían de métodos que no usan.

---

### D — Principio de Inversión de Dependencia (DIP)
```typescript
constructor(
    private usersRepository: iUsersRepostiory,
    private mailProvider: IMailProvider,
)
```

El módulo de alto nivel (`CreateUserUseCase`) no depende de implementaciones de bajo nivel.

Depende solo de abstracciones.

❌ Incorrecto:

```typescript
private usersRepository = new PostgresUsersRepository()
private mailProvider = new MailtrapMailProvider()
```

✅ Correcto:

```typescript
private usersRepository: iUsersRepository
private mailProvider: IMailProvider
```

Esto hace que la aplicación sea:

- menos acoplada,
- más fácil de probar,
- más fácil de mantener,
- más fácil de escalar.

Las implementaciones concretas se inyectan externamente:

```typescript
const usersRepository = new PostgresUsersRepository();
const mailProvider = new MailtrapMailProvider();

const createUserUseCase = new CreateUserUseCase(
    usersRepository,
    mailProvider
);
```

Esta es la idea central del DIP:

> "Dependa de abstracciones, no de implementaciones concretas."

</details>

<details>
  <summary>Cómo se aplicó en CreateUserController.ts</summary>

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

## Conceptos:

### S — Principio de Responsabilidad Única (SRP)

El `CreateUserController` tiene solo una responsabilidad:

- manejar el flujo de solicitud/respuesta HTTP para la creación de usuario.

Sus responsabilidades son:

- recibir datos de la solicitud,
- llamar al caso de uso,
- retornar una respuesta HTTP,
- manejar errores HTTP.

No:

- contiene reglas de negocio,
- accede a la base de datos,
- envía correos electrónicos,
- valida lógica de repositorio.

Toda la lógica de negocio se delega al `CreateUserUseCase`.

Esto mantiene el controlador delgado y enfocado solo en preocupaciones de la capa de transporte.

---

### O — Principio Abierto/Cerrado (OCP)

El controlador está abierto para extensión pero cerrado para modificación.

Por ejemplo, podría:

- agregar middleware,
- crear otro controlador,
- alterar la implementación del caso de uso,

sin modificar la estructura del controlador en sí.

**Ejemplo:**

```typescript
class CreateAdminUserUseCase
class CreateCustomerUserUseCase
```

El controlador puede funcionar con cualquier estructura de caso de uso compatible.

---

### L — Principio de Sustitución de Liskov (LSP)

```typescript
private createUserUseCase: CreateUserUseCase
```

Este no es un ejemplo perfecto de LSP porque el controlador depende directamente de una clase concreta en lugar de una abstracción/interfaz.

Un enfoque más amigable con SOLID sería:

```typescript
private createUserUseCase: ICreateUserUseCase
```

De esta manera, diferentes implementaciones podrían sustituirse mutuamente sin romper el controlador.

**Ejemplo:**

```typescript
class CreateUserUseCase
class MockCreateUserUseCase
class CreateUserUseCaseCached
```

Todos podrían sustituirse de forma segura si respetaran el mismo contrato.

En este momento, LSP se aplica solo parcialmente.

---

### I — Principio de Segregación de Interfaz (ISP)

ISP no es fuertemente visible aquí porque el controlador no implementa interfaces.

Sin embargo, el controlador interactúa con una dependencia muy enfocada:

```typescript
createUserUseCase.execute()
```

En lugar de depender de un servicio grande con métodos no relacionados.

Esto ya ayuda a mantener las responsabilidades separadas.

---

### D — Principio de Inversión de Dependencia (DIP)
```typescript
constructor(
    private createUserUseCase: CreateUserUseCase,
) {}
```

La Inyección de Dependencia se está aplicando porque la dependencia se inyecta a través del constructor.

Sin embargo, esta es solo una aplicación parcial del DIP porque el controlador aún depende de una clase concreta:

```typescript
CreateUserUseCase
```

en lugar de una abstracción/interfaz.

Un enfoque de DIP más sólido sería:

```typescript
interface ICreateUserUseCase {
   execute(data: ICreateUserRequestDTO): Promise<void>
}
```

Entonces:

```typescript
private createUserUseCase: ICreateUserUseCase
```

Esto reduciría aún más el acoplamiento y mejoraría:

- pruebas,
- escalabilidad,
- mock,
- mantenibilidad.

</details>

## Licencia
Este proyecto está bajo la licencia MIT.
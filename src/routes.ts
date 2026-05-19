import { request, response, Router } from "express";
import { createUserController } from "./useCases/CreateUser/index.js";

const router = Router()

router.post('/users', (request, response) => {
    return createUserController.handle(request, response);
});

export { router }
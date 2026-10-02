import { type Request, type Response } from "express";
import { getByEmail, createUser } from "../repositories/user.repository";


async function register(req: Request, res: Response): Promise<void> {
    const email: string = req.body.email;
    const name: string = req.body.name;
    const password: string = req.body.password;

    const user = await getByEmail(email);

    if (user) {
        res.status(409).send({
            success: false,
            message: "User already registered"
        });
        return;
    }

    const createdUser = await createUser({ name, email, password });

    if (!createdUser) {
        res.status(500).send({
            success: false,
            message: "Unable to create new User"
        });
        return;
    }

    res.status(201).send({ success: true });
}

async function login(req: Request, res: Response): Promise<void> {
    const email: string = req.body.email;
    const password: string = req.body.password;

    const user = await getByEmail(email);

    if (!user || user.password !== password) {
        res.status(401).send({
            success: false,
            message: "Wrong password or email"
        });
        return;
    }

    res.status(201).send({
        success: true,
        data: {
            id: user.id,
            name: user.name
        }
    });
}

export { register, login };
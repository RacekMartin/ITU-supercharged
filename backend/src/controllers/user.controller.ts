import { type Request, type Response } from "express";
import { getByEmail, create } from "../repositories/user.repository";


const register = async (req: Request, res: Response): Promise<void> => {
    const email: string = req.body.email;
    const name: string = req.body.name;
    const password: string = req.body.password;

    const user = await getByEmail(email);

    if (user) {
        res.status(409).send({
            message: "User already registered"
        });
        return;
    }

    try {
        const createdUser = await create({ name, email, password });
        res.status(201).send({
            data: {
                user: {
                    name: createdUser.name,
                    email: createdUser.email
                }
            }
        });
    } catch (error) {
        res.status(500).send({
            message: "Unable to create new user"
        });
    }
};

const login = async (req: Request, res: Response): Promise<void> => {
    const email: string = req.body.email;
    const password: string = req.body.password;

    const user = await getByEmail(email);

    if (!user || user.password !== password) {
        res.status(401).send({
            message: "Wrong password or email"
        });
        return;
    }

    res.status(201).send({
        data: {
            id: user.id,
            name: user.name
        }
    });
};

export { register, login };
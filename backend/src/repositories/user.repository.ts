import { db } from '../../prisma/db'
import type { Prisma, User } from '../generated/prisma/client';

const create = async (data: Prisma.UserCreateInput): Promise<User | null> => {
    return await db.user.create({
        data
    })
};

const getByEmail = async (email: string): Promise<User | null> => {
    return await db.user.findFirst({
        where: {
            email
        }
    });
}


export { getByEmail, create };
import { db } from '../../prisma/db'
import type { User } from '../generated/prisma/client';


export interface UserInfo {
    name: string,
    email: string,
    password: string
};


const createUser = async (userInfo: UserInfo): Promise<User | null> => {
    return await db.user.create({
        data: {
            name: userInfo.name,
            email: userInfo.email,
            password: userInfo.password
        }
    })
};

const getById = async (id: string): Promise<User | null> => {
    return await db.user.findFirst({
        where: {
            id
        }
    });
};

const getByEmail = async (email: string): Promise<User | null> => {
    return await db.user.findFirst({
        where: {
            email
        }
    });
}


export { getById, getByEmail, createUser };
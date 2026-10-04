// Martin Raček, xracekm00

import { db } from "../../prisma/db";
import type { Event, Prisma } from "../generated/prisma/client";

export const createEvent = async (data: Prisma.EventCreateInput): Promise<Event> => {
    return await db.event.create({ data })
}

export const getAllUsersEvents = async (userId: string): Promise<Event[]> => {
    return await db.event.findMany({
        where: {userId: userId},
        orderBy: {dateStart: "asc"}
    })
}

export const updateEvent = async (eventId: string, data: Prisma.EventUpdateInput): Promise<Event> => {
    return await db.event.update({
        where: { id: eventId},
        data: data
    })
}

export const deleteEvent = async (eventId: string): Promise<void> => {
    await db.event.delete({
        where: {id: eventId}
    })
}
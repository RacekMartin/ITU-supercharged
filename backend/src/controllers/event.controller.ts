// Martin Raček, xracekm00

import type { Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import * as EventRepository from "../repositories/event.repository";

function isNotFoundError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
}

function isValidDate(date: Date): boolean {
    return (!isNaN(date.getTime()))
}

export const handleCreateEvent = async(req: Request, res: Response): Promise<void> => {
    const { name, description, dateStart, dateEnd, colorHex, userId } = req.body

    if(!name || !userId || !dateStart) {
        res.status(400).send({ message: "Fields name, userId and dateStart are required" });
        return;
    }

    const start = new Date(dateStart);
    if (!isValidDate(start)) {
        res.status(400).send({ message: "Invalid dateStart" });
        return;
    }

    let end: Date | undefined;
    if (dateEnd) {
        end = new Date(dateEnd)
        if (!isValidDate(end)) {
            res.status(400).send({ message: "Invalid dateEnd" });
            return;
        }
        if (end < start) {
            res.status(400).send({ message: "dateEnd must come after dateStart" });
            return;
        }
    }

    const data: Prisma.EventCreateInput = {
        name: name,
        description: description,
        dateStart: start,
        dateEnd: end ?? null,
        colorHex: colorHex,
        user: { connect: { id: userId } }
    }

    try {
        const event = await EventRepository.createEvent(data);
        res.status(201).send({ data: { event } });
    } catch (error) {
        res.status(500).send({ message: "Unable to create event" });
    }
}

export const handleGetUsersEvents = async(req: Request<{ userId: string}>, res: Response): Promise<void> => {
    try {
        const events = await EventRepository.getAllUsersEvents(req.params.userId);
        res.status(200).send({ data: { events } });
    } catch (error) {
        res.status(500).send({ message: "Unable to load events" });
    }
}

export const handleUpdateEvent = async(req: Request<{ eventId: string }>, res: Response): Promise<void> => {
    const { name, description, dateStart, dateEnd, colorHex } = req.body
    const data: Prisma.EventUpdateInput = {
        name: name,
        description: description,
        /*
        When these two are not specified, its value is derived from undefined
        and set to null. This deletes the two attributes with every PATCH request
        
        dateStart: dateStart,
        dateEnd: dateEnd ?? null,
        */
        colorHex: colorHex
    }

    if ("name" in req.body && !name) {
        res.status(400).send({ message: "Field name cannot be left empty when modifying event"})
        return;
    }

    let start: Date | undefined;
    if ("dateStart" in req.body) {
        start = new Date(dateStart);
        if (dateStart === null || !isValidDate(start)) {
            res.status(400).send({ message: "Invalid dateStart entered while modifying event" })
            return;
        }
        data.dateStart = start
    }

    let end: Date | undefined | null;
    if ("dateEnd" in req.body) {
        end = (dateEnd === null) ? null : new Date(dateEnd);
        if (end !== null && !isValidDate(end)) {
            res.status(400).send({ message: "Invalid dateEnd entered while modifying event" })
            return;
        }
        data.dateEnd = end
    }

    if (start && end && end < start) {
        res.status(400).send({ message: "dateEnd must come after dateStart" })
        return;
    }

    try {
        const event = await EventRepository.updateEvent(req.params.eventId, data);
        res.status(200).send({ data: { event } });
    } catch (error) {
        if (isNotFoundError(error)) {
            res.status(404).send({ message: "Event not found" });
        } else {
            res.status(500).send({ message: "Unable to update event" });
        }
    }
}

export const handleDeleteEvent = async (req: Request<{ eventId: string }>, res: Response): Promise<void> => {
    try {
        await EventRepository.deleteEvent(req.params.eventId);
        res.status(204).send();
    } catch (error) {
        if(isNotFoundError(error)){
            res.status(404).send({ message: "Event not found" });
        } else {
            res.status(500).send({ message: "Unable to delete event" });
        }
    }
}
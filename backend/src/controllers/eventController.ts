import type { Request, Response } from 'express'
import * as eventService from '../services/eventService.js'

type IdRequest = Request<{ id: string }>

export const createEvent = async (req: Request, res: Response) => {
  res.status(201).json(await eventService.createEvent(req.body))
}

export const getEvents = async (_req: Request, res: Response) => {
  res.json(await eventService.listUpcoming())
}

export const updateEvent = async (req: IdRequest, res: Response) => {
  res.json(await eventService.updateEvent(req.params.id, req.body))
}

export const deleteEvent = async (req: IdRequest, res: Response) => {
  await eventService.deleteEvent(req.params.id)
  res.json({ message: 'Event deleted successfully' })
}

export const addSeats = async (req: IdRequest, res: Response) => {
  res.json(await eventService.addSeats(req.params.id, req.body.seats))
}

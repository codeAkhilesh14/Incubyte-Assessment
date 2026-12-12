import type { Request, Response } from 'express'
import * as bookingService from '../services/bookingService.js'

type IdRequest = Request<{ id: string }>

export const bookEvent = async (req: IdRequest, res: Response) => {
  res.status(201).json(await bookingService.bookTickets(req.user!.id, req.params.id, req.body.tickets))
}

export const getMyBookings = async (req: Request, res: Response) => {
  res.json(await bookingService.myBookings(req.user!.id))
}

export const cancelBooking = async (req: IdRequest, res: Response) => {
  res.json(await bookingService.cancelBooking(req.user!.id, req.params.id))
}

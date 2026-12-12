import type { Request, Response } from 'express'
import * as bookingService from '../services/bookingService.js'

type IdRequest = Request<{ id: string }>

export const bookEvent = async (req: IdRequest, res: Response) => {
  res.status(201).json(await bookingService.bookTickets(req.user!.id, req.params.id, req.body.tickets))
}

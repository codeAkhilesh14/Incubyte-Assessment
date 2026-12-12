// Errors we throw on purpose; the error handler turns them into { message } with the right status
export default class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

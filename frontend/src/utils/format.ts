// formatters are created once, Intl constructors are surprisingly expensive
const price = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const month = new Intl.DateTimeFormat('en-IN', { month: 'short' })

export const formatPrice = (value: number) => price.format(value)
export const formatDate = (value: string) => date.format(new Date(value))
export const formatTime = (value: string) => time.format(new Date(value))
export const formatMonth = (value: string) => month.format(new Date(value))

export const currentYear = new Date().getFullYear()

export const hasStarted = (value: string) => new Date(value).getTime() <= Date.now()

// ISO string -> value for <input type="datetime-local"> in the user's timezone
export const toDateTimeInput = (value: string) => {
  const d = new Date(value)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

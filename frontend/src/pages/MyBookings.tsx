import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { IoLocationOutline, IoTicketOutline, IoTimeOutline } from 'react-icons/io5'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import api, { errorMessage } from '../utils/api'
import { formatDate, formatMonth, formatPrice, formatTime, hasStarted } from '../utils/format'
import type { Booking } from '../types'

const canCancel = (b: Booking) => b.status === 'confirmed' && !!b.event && !hasStarted(b.event.date)

const statusStyle = (b: Booking) => {
  if (b.status === 'cancelled') return 'bg-red-500/10 text-red-500'
  if (b.event && hasStarted(b.event.date)) return 'bg-neutral-500/10 text-neutral-500'
  return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
}

const MyBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState<Booking | null>(null)
  const closeDialog = useCallback(() => setCancelling(null), [])

  useEffect(() => {
    api.get<Booking[]>('/bookings/me')
      .then(({ data }) => setBookings(data))
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false))
  }, [])

  const stats = useMemo(() => {
    const active = bookings.filter(canCancel)
    return [
      { label: 'Upcoming bookings', value: active.length },
      { label: 'Tickets held', value: active.reduce((sum, b) => sum + b.tickets, 0) },
      { label: 'Total spent', value: formatPrice(bookings.filter((b) => b.status === 'confirmed').reduce((sum, b) => sum + b.totalPrice, 0)) },
    ]
  }, [bookings])

  const cancelBooking = async () => {
    const { data } = await api.post<Booking>(`/bookings/${cancelling!._id}/cancel`)
    setBookings((list) => list.map((b) => (b._id === data._id ? { ...b, status: data.status } : b)))
    toast.success('Booking cancelled, your tickets were released')
  }

  if (loading) return <div className='space-y-4'>{Array.from({ length: 4 }, (_, i) => <div key={i} className='card h-28 animate-pulse' />)}</div>

  return (
    <div className='space-y-8'>
      <div>
        <h1 className='text-3xl font-bold tracking-tight sm:text-4xl'>My bookings</h1>
        <p className='mt-1 text-sm text-neutral-500 dark:text-neutral-400'>Everything you've booked, in one place.</p>
      </div>

      <div className='grid gap-4 sm:grid-cols-3'>
        {stats.map((stat) => (
          <div key={stat.label} className='card p-5'>
            <p className='text-xs font-medium text-neutral-500 dark:text-neutral-400'>{stat.label}</p>
            <p className='mt-1 text-2xl font-bold'>{stat.value}</p>
          </div>
        ))}
      </div>

      {!bookings.length ? (
        <EmptyState icon={IoTicketOutline} title='No bookings yet' text="Once you book tickets for an event they'll show up here.">
          <Link to='/' className='btn btn-primary'>Browse events</Link>
        </EmptyState>
      ) : (
        <ul className='space-y-3'>
          {bookings.map((booking) => {
            const { event } = booking
            return (
              <li key={booking._id} className='card flex animate-fade flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5'>
                <div className='grid size-16 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'>
                  {event ? (
                    <div className='text-center leading-none'>
                      <p className='text-2xl font-bold'>{new Date(event.date).getDate()}</p>
                      <p className='text-[11px] font-semibold uppercase opacity-60'>{formatMonth(event.date)}</p>
                    </div>
                  ) : <IoTicketOutline size={24} />}
                </div>

                <div className='min-w-0 flex-1'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <h3 className='truncate font-semibold'>{event?.name ?? 'Event no longer available'}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${statusStyle(booking)}`}>
                      {booking.status === 'confirmed' && event && hasStarted(event.date) ? 'completed' : booking.status}
                    </span>
                  </div>
                  {event && (
                    <div className='mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-500 dark:text-neutral-400'>
                      <span className='flex items-center gap-1.5'><IoLocationOutline /> {event.venue}</span>
                      <span className='flex items-center gap-1.5'><IoTimeOutline /> {formatDate(event.date)} · {formatTime(event.date)}</span>
                    </div>
                  )}
                  <p className='mt-1.5 text-xs text-neutral-400'>Booked on {formatDate(booking.createdAt)} at {formatTime(booking.createdAt)}</p>
                </div>

                <div className='flex items-center justify-between gap-6 border-t border-neutral-200 pt-3 sm:border-0 sm:pt-0 dark:border-neutral-800'>
                  <div className='sm:text-right'>
                    <p className='text-lg font-bold'>{formatPrice(booking.totalPrice)}</p>
                    <p className='text-xs text-neutral-500'>{booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}</p>
                  </div>
                  {canCancel(booking) && <button className='btn btn-ghost hover:!border-red-500/50 hover:!text-red-500' onClick={() => setCancelling(booking)}>Cancel</button>}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {cancelling && (
        <ConfirmModal title='Cancel booking?' confirmLabel='Cancel booking' onClose={closeDialog} onConfirm={cancelBooking}
          message={`Your ${cancelling.tickets} ticket${cancelling.tickets > 1 ? 's' : ''} for "${cancelling.event?.name}" will be released. This can't be undone.`} />
      )}
    </div>
  )
}

export default MyBookings

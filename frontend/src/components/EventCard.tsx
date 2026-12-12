import { memo } from 'react'
import { IoAddCircleOutline, IoCreateOutline, IoLocationOutline, IoTimeOutline, IoTrashOutline } from 'react-icons/io5'
import { categoryIcons } from '../data/categories'
import { formatDate, formatMonth, formatPrice, formatTime, hasStarted } from '../utils/format'
import type { EventItem } from '../types'

export type EventAction = 'book' | 'edit' | 'seats' | 'delete'

interface EventCardProps {
  event: EventItem
  isAdmin: boolean
  onAction: (action: EventAction, event: EventItem) => void
}

const seatsLabel = (seats: number) => {
  if (!seats) return { text: 'Sold out', tone: 'text-red-500' }
  if (seats < 20) return { text: `Only ${seats} left`, tone: 'text-amber-500' }
  return { text: `${seats} seats left`, tone: 'text-neutral-500 dark:text-neutral-400' }
}

// memo: a booking only changes one card, the rest of the grid shouldn't re-render
const EventCard = memo(({ event, isAdmin, onAction }: EventCardProps) => {
  const Icon = categoryIcons[event.category]
  const started = hasStarted(event.date)
  const seats = seatsLabel(event.seats)

  return (
    <article className='card group flex animate-fade flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-neutral-900/5 dark:hover:border-neutral-700 dark:hover:shadow-black/40'>
      <div className='relative flex h-36 justify-between overflow-hidden bg-gradient-to-br from-neutral-800 via-neutral-900 to-black p-4 text-white'>
        <span className='flex h-fit items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium capitalize backdrop-blur'>
          <Icon /> {event.category}
        </span>
        <div className='h-fit rounded-xl bg-white px-3 py-1.5 text-center text-neutral-900'>
          <p className='text-xl font-bold leading-none'>{new Date(event.date).getDate()}</p>
          <p className='text-[11px] font-semibold uppercase text-neutral-500'>{formatMonth(event.date)}</p>
        </div>
        <Icon className='absolute -bottom-6 -left-4 size-32 text-white/[0.06] transition duration-500 group-hover:scale-110 group-hover:rotate-6' />
      </div>

      <div className='flex flex-1 flex-col p-5'>
        <p className='text-[11px] font-semibold uppercase tracking-wider text-neutral-400'>{event.code}</p>
        <h3 className='mt-1 line-clamp-2 text-lg font-semibold leading-snug'>{event.name}</h3>
        <div className='mt-3 space-y-1.5 text-sm text-neutral-500 dark:text-neutral-400'>
          <p className='flex items-center gap-2'><IoLocationOutline className='shrink-0' /> <span className='truncate'>{event.venue}</span></p>
          <p className='flex items-center gap-2'><IoTimeOutline className='shrink-0' /> {formatDate(event.date)} · {formatTime(event.date)}</p>
        </div>

        <div className='mt-auto flex items-end justify-between pt-5'>
          <p><span className='text-xl font-bold'>{formatPrice(event.price)}</span><span className='text-xs text-neutral-500'> / ticket</span></p>
          <p className={`text-xs font-medium ${seats.tone}`}>{seats.text}</p>
        </div>

        <button className='btn btn-primary mt-4 w-full' disabled={started || !event.seats} onClick={() => onAction('book', event)}>
          {started ? 'Event started' : event.seats ? 'Book tickets' : 'Sold out'}
        </button>

        {isAdmin && (
          <div className='mt-3 flex justify-center gap-1 border-t border-neutral-200 pt-3 dark:border-neutral-800'>
            <button className='icon-btn' title='Edit event' onClick={() => onAction('edit', event)}><IoCreateOutline size={18} /></button>
            <button className='icon-btn' title='Add seats' onClick={() => onAction('seats', event)}><IoAddCircleOutline size={18} /></button>
            <button className='icon-btn hover:!text-red-500' title='Delete event' onClick={() => onAction('delete', event)}><IoTrashOutline size={18} /></button>
          </div>
        )}
      </div>
    </article>
  )
})

export default EventCard

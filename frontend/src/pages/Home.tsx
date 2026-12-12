import { useCallback, useState } from 'react'
import { toast } from 'react-toastify'
import { IoAdd, IoCalendarClearOutline } from 'react-icons/io5'
import EventCard, { type EventAction } from '../components/EventCard'
import Filters from '../components/Filters'
import { emptyFilters } from '../data/filters'
import EmptyState from '../components/EmptyState'
import QuantityModal from '../components/QuantityModal'
import EventFormModal from '../components/EventFormModal'
import ConfirmModal from '../components/ConfirmModal'
import useEvents from '../customHooks/useEvents'
import { useAppSelector } from '../redux/store'
import { formatDate } from '../utils/format'
import api from '../utils/api'
import type { EventInput, EventItem } from '../types'

type Dialog = { action: EventAction | 'create'; event?: EventItem } | null

const byDate = (a: EventItem, b: EventItem) => a.date.localeCompare(b.date)

const Home = () => {
  const { userData } = useAppSelector((state) => state.user)
  const isAdmin = userData?.role === 'admin'
  const [filters, setFilters] = useState(emptyFilters)
  const { events, setEvents, loading } = useEvents(filters)
  const [dialog, setDialog] = useState<Dialog>(null)

  // stable callbacks so memoized cards and the modal's effect don't re-run needlessly
  const closeDialog = useCallback(() => setDialog(null), [])
  const handleAction = useCallback((action: EventAction, event: EventItem) => setDialog({ action, event }), [])

  const replaceEvent = (updated: EventItem) => setEvents((list) => list.map((e) => (e._id === updated._id ? updated : e)).sort(byDate))
  const event = dialog?.event

  const bookTickets = async (tickets: number) => {
    await api.post(`/events/${event!._id}/book`, { tickets })
    replaceEvent({ ...event!, seats: event!.seats - tickets })
    toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event!.name}`)
  }

  const addSeats = async (seats: number) => {
    const { data } = await api.post(`/events/${event!._id}/add-seats`, { seats })
    replaceEvent(data)
    toast.success(`Added ${seats} seats`)
  }

  const saveEvent = async (input: EventInput) => {
    if (event) {
      const { data } = await api.put(`/events/${event._id}`, input)
      replaceEvent(data)
      return void toast.success('Event updated')
    }
    const { data } = await api.post('/events', input)
    setEvents((list) => [...list, data].sort(byDate))
    toast.success('Event created')
  }

  const deleteEvent = async () => {
    await api.delete(`/events/${event!._id}`)
    setEvents((list) => list.filter((e) => e._id !== event!._id))
    toast.success('Event deleted')
  }

  return (
    <div className='space-y-8'>
      <section className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='text-sm text-neutral-500 dark:text-neutral-400'>Hey {userData?.name.split(' ')[0]} 👋</p>
          <h1 className='mt-1 text-3xl font-bold tracking-tight sm:text-4xl'>Discover upcoming events</h1>
        </div>
        {isAdmin && <button className='btn btn-primary' onClick={() => setDialog({ action: 'create' })}><IoAdd size={18} /> New event</button>}
      </section>

      <Filters filters={filters} onChange={setFilters} />

      {loading && !events.length ? (
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {Array.from({ length: 8 }, (_, i) => <div key={i} className='card h-96 animate-pulse bg-neutral-100 dark:bg-neutral-900' />)}
        </div>
      ) : events.length ? (
        <>
          <p className='text-sm text-neutral-500'>{events.length} event{events.length > 1 ? 's' : ''} found</p>
          <div className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${loading ? 'opacity-50' : ''}`}>
            {events.map((item) => <EventCard key={item._id} event={item} isAdmin={isAdmin} onAction={handleAction} />)}
          </div>
        </>
      ) : (
        <EmptyState icon={IoCalendarClearOutline} title='No events found' text='Try a different search or clear the filters to see everything coming up.'>
          <button className='btn btn-ghost' onClick={() => setFilters(emptyFilters)}>Clear filters</button>
        </EmptyState>
      )}

      {dialog?.action === 'book' && event && (
        <QuantityModal title='Book tickets' subtitle={`${event.name} · ${formatDate(event.date)}`} unit='tickets'
          confirmLabel='Confirm booking' max={event.seats} price={event.price} onClose={closeDialog} onConfirm={bookTickets} />
      )}
      {dialog?.action === 'seats' && event && (
        <QuantityModal title='Add seats' subtitle={`${event.name} · ${event.seats} seats now`} unit='seats'
          confirmLabel='Add seats' onClose={closeDialog} onConfirm={addSeats} />
      )}
      {(dialog?.action === 'edit' || dialog?.action === 'create') && <EventFormModal event={event} onClose={closeDialog} onSave={saveEvent} />}
      {dialog?.action === 'delete' && event && (
        <ConfirmModal title='Delete event?' message={`"${event.name}" will be removed permanently. This can't be undone.`}
          confirmLabel='Delete event' onClose={closeDialog} onConfirm={deleteEvent} />
      )}
    </div>
  )
}

export default Home

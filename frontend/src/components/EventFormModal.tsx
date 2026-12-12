import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import Field from './Field'
import Spinner from './Spinner'
import useSubmit from '../customHooks/useSubmit'
import { CATEGORIES } from '../data/categories'
import { toDateTimeInput } from '../utils/format'
import type { EventInput, EventItem } from '../types'

interface EventFormModalProps {
  event?: EventItem // edit mode when provided
  onClose: () => void
  onSave: (data: EventInput) => Promise<void>
}

const blank = { code: '', name: '', venue: '', category: 'concert', date: '', price: '', seats: '' }

const EventFormModal = ({ event, onClose, onSave }: EventFormModalProps) => {
  const [form, setForm] = useState(() =>
    event ? { ...event, date: toDateTimeInput(event.date), price: String(event.price), seats: String(event.seats) } : blank,
  )
  const set = (key: keyof typeof blank) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value })

  const [handleSubmit, loading] = useSubmit(async (e: FormEvent) => {
    e.preventDefault()
    await onSave({
      code: form.code,
      name: form.name,
      venue: form.venue,
      category: form.category as EventInput['category'],
      date: new Date(form.date).toISOString(),
      price: Number(form.price),
      seats: Number(form.seats),
    })
    onClose()
  })

  return (
    <Modal title={event ? 'Edit event' : 'New event'} subtitle={event ? event.name : 'Fill in the details to publish an event.'} onClose={onClose}>
      <form onSubmit={handleSubmit} className='grid grid-cols-2 gap-4'>
        <Field label='Event code' placeholder='e.g. CON-2027' required value={form.code} onChange={set('code')} />
        <Field label='Category'>
          <select className='input capitalize' value={form.category} onChange={set('category')}>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </Field>
        <Field className='col-span-2' label='Event name' placeholder='Coldplay: Music of the Spheres' required value={form.name} onChange={set('name')} />
        <Field className='col-span-2' label='Venue' placeholder='DY Patil Stadium, Navi Mumbai' required value={form.venue} onChange={set('venue')} />
        <Field className='col-span-2' label='Date & time' type='datetime-local' required value={form.date} onChange={set('date')} />
        <Field label='Ticket price (₹)' type='number' min={0} step='any' required value={form.price} onChange={set('price')} />
        <Field label='Seats available' type='number' min={0} step={1} required value={form.seats} onChange={set('seats')} />
        <button className='btn btn-primary col-span-2 mt-2 py-3' disabled={loading}>
          {loading && <Spinner />} {event ? 'Save changes' : 'Create event'}
        </button>
      </form>
    </Modal>
  )
}

export default EventFormModal

import { useState } from 'react'
import { IoLocationOutline, IoOptionsOutline, IoSearch } from 'react-icons/io5'
import { CATEGORIES, categoryIcons } from '../data/categories'
import { emptyFilters } from '../data/filters'
import Field from './Field'
import type { EventFilters } from '../types'

interface FiltersProps {
  filters: EventFilters
  onChange: (filters: EventFilters) => void
}

const chip = (active: boolean) =>
  `btn shrink-0 rounded-full px-3.5 py-1.5 capitalize ${active
    ? 'btn-primary'
    : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-600'}`

const Filters = ({ filters, onChange }: FiltersProps) => {
  const [showMore, setShowMore] = useState(false)
  const set = (key: keyof EventFilters, value: string) => onChange({ ...filters, [key]: value })
  const advancedCount = (['from', 'to', 'minPrice', 'maxPrice'] as const).filter((key) => filters[key]).length

  return (
    <section className='space-y-4'>
      <div className='flex flex-col gap-3 sm:flex-row'>
        <div className='relative flex-1'>
          <IoSearch className='absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400' />
          <input className='input pl-10' placeholder='Search events...' value={filters.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className='relative sm:w-64'>
          <IoLocationOutline className='absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400' />
          <input className='input pl-10' placeholder='Venue or city' value={filters.venue} onChange={(e) => set('venue', e.target.value)} />
        </div>
        <button className='btn btn-ghost' onClick={() => setShowMore((prev) => !prev)}>
          <IoOptionsOutline /> Filters
          {advancedCount > 0 && <span className='grid size-5 place-items-center rounded-full bg-neutral-900 text-[10px] text-white dark:bg-white dark:text-neutral-900'>{advancedCount}</span>}
        </button>
      </div>

      {showMore && (
        <div className='card grid animate-fade gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5'>
          <Field label='From date' type='date' value={filters.from} onChange={(e) => set('from', e.target.value)} />
          <Field label='To date' type='date' value={filters.to} onChange={(e) => set('to', e.target.value)} />
          <Field label='Min price (₹)' type='number' min={0} placeholder='0' value={filters.minPrice} onChange={(e) => set('minPrice', e.target.value)} />
          <Field label='Max price (₹)' type='number' min={0} placeholder='Any' value={filters.maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
          <button className='btn btn-ghost self-end' onClick={() => onChange(emptyFilters)}>Clear all</button>
        </div>
      )}

      <div className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]'>
        <button className={chip(!filters.category)} onClick={() => set('category', '')}>All</button>
        {CATEGORIES.map((category) => {
          const Icon = categoryIcons[category]
          return (
            <button key={category} className={chip(filters.category === category)} onClick={() => set('category', category)}>
              <Icon /> {category}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default Filters

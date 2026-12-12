import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import api, { errorMessage } from '../utils/api'
import type { EventFilters, EventItem } from '../types'

// empty fields are dropped; date inputs become start/end of that day
const toParams = ({ from, to, ...rest }: EventFilters) => ({
  ...Object.fromEntries(Object.entries(rest).filter(([, value]) => value.trim())),
  ...(from && { from: new Date(`${from}T00:00`).toISOString() }),
  ...(to && { to: new Date(`${to}T23:59:59`).toISOString() }),
})

const useEvents = (filters: EventFilters) => {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    // debounce typing so we don't fire a request per keystroke
    const timer = setTimeout(() => {
      setLoading(true)
      api
        .get<EventItem[]>('/events/search', { params: toParams(filters), signal: controller.signal })
        .then(({ data }) => setEvents(data))
        .catch((error) => !controller.signal.aborted && toast.error(errorMessage(error)))
        .finally(() => !controller.signal.aborted && setLoading(false))
    }, 350)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [filters])

  return { events, setEvents, loading }
}

export default useEvents

import type { IconType } from 'react-icons'
import { IoBasketballOutline, IoHappyOutline, IoMicOutline, IoMusicalNotesOutline, IoSparklesOutline, IoTicketOutline } from 'react-icons/io5'
import type { Category } from '../types'

// keep in sync with CATEGORIES in backend/src/model/eventModel.ts
export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival'] as const

export const categoryIcons: Record<Category, IconType> = {
  concert: IoMusicalNotesOutline,
  conference: IoMicOutline,
  sports: IoBasketballOutline,
  theatre: IoTicketOutline,
  comedy: IoHappyOutline,
  festival: IoSparklesOutline,
}

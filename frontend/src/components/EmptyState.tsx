import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'

interface EmptyStateProps {
  icon: IconType
  title: string
  text: string
  children?: ReactNode
}

const EmptyState = ({ icon: Icon, title, text, children }: EmptyStateProps) => (
  <div className='card flex flex-col items-center border-dashed px-6 py-16 text-center'>
    <span className='grid size-14 place-items-center rounded-2xl bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'><Icon size={26} /></span>
    <h3 className='mt-4 font-semibold'>{title}</h3>
    <p className='mt-1 max-w-sm text-sm text-neutral-500 dark:text-neutral-400'>{text}</p>
    {children && <div className='mt-5'>{children}</div>}
  </div>
)

export default EmptyState

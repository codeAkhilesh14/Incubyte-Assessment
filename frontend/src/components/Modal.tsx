import { useEffect, type ReactNode } from 'react'
import { IoClose } from 'react-icons/io5'

interface ModalProps {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
}

const Modal = ({ title, subtitle, onClose, children }: ModalProps) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center' onClick={onClose}>
      <div role='dialog' aria-modal='true' aria-label={title}
        className='card max-h-[90vh] w-full max-w-md animate-pop overflow-y-auto p-6 shadow-2xl'
        onClick={(e) => e.stopPropagation()}>
        <div className='mb-5 flex items-start justify-between gap-4'>
          <div>
            <h2 className='text-lg font-semibold'>{title}</h2>
            {subtitle && <p className='mt-0.5 text-sm text-neutral-500 dark:text-neutral-400'>{subtitle}</p>}
          </div>
          <button className='icon-btn -mr-2 -mt-1' onClick={onClose} aria-label='Close'><IoClose size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default Modal

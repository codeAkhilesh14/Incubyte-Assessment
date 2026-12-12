import { useState } from 'react'
import { IoAdd, IoRemove } from 'react-icons/io5'
import Modal from './Modal'
import Spinner from './Spinner'
import useSubmit from '../customHooks/useSubmit'
import { formatPrice } from '../utils/format'

interface QuantityModalProps {
  title: string
  subtitle: string
  unit: string
  confirmLabel: string
  max?: number
  price?: number // when set, a total is shown (booking)
  onClose: () => void
  onConfirm: (count: number) => Promise<void>
}

// shared by "Book tickets" and "Add seats"
const QuantityModal = ({ title, subtitle, unit, confirmLabel, max = 10000, price, onClose, onConfirm }: QuantityModalProps) => {
  const [count, setCount] = useState(1)
  const clamp = (value: number) => Math.min(max, Math.max(1, Math.floor(value) || 1))

  const [handleConfirm, loading] = useSubmit(async () => {
    await onConfirm(count)
    onClose()
  })

  return (
    <Modal title={title} subtitle={subtitle} onClose={onClose}>
      <p className='mb-2 text-xs font-medium text-neutral-500 dark:text-neutral-400'>Number of {unit}</p>
      <div className='flex items-center gap-3'>
        <button className='btn btn-ghost size-12 p-0' onClick={() => setCount(clamp(count - 1))} disabled={count <= 1} aria-label='Decrease'><IoRemove /></button>
        <input className='input h-12 flex-1 text-center text-lg font-semibold' type='number' min={1} max={max} value={count}
          onChange={(e) => setCount(clamp(Number(e.target.value)))} />
        <button className='btn btn-ghost size-12 p-0' onClick={() => setCount(clamp(count + 1))} disabled={count >= max} aria-label='Increase'><IoAdd /></button>
      </div>
      {max < 10000 && <p className='mt-2 text-xs text-neutral-500'>{max} available</p>}

      {price !== undefined && (
        <div className='mt-5 space-y-2 rounded-xl bg-neutral-100 p-4 text-sm dark:bg-neutral-800/60'>
          <p className='flex justify-between text-neutral-500 dark:text-neutral-400'><span>{formatPrice(price)} × {count}</span><span>{formatPrice(price * count)}</span></p>
          <p className='flex justify-between border-t border-neutral-200 pt-2 font-semibold dark:border-neutral-700'><span>Total</span><span>{formatPrice(price * count)}</span></p>
        </div>
      )}

      <button className='btn btn-primary mt-6 w-full py-3' onClick={handleConfirm} disabled={loading}>
        {loading && <Spinner />} {confirmLabel}
      </button>
    </Modal>
  )
}

export default QuantityModal

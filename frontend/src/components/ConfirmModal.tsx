import Modal from './Modal'
import Spinner from './Spinner'
import useSubmit from '../customHooks/useSubmit'

interface ConfirmModalProps {
  title: string
  message: string
  confirmLabel: string
  onClose: () => void
  onConfirm: () => Promise<void>
}

const ConfirmModal = ({ title, message, confirmLabel, onClose, onConfirm }: ConfirmModalProps) => {
  const [handleConfirm, loading] = useSubmit(async () => {
    await onConfirm()
    onClose()
  })

  return (
    <Modal title={title} onClose={onClose}>
      <p className='text-sm text-neutral-500 dark:text-neutral-400'>{message}</p>
      <div className='mt-6 flex justify-end gap-2'>
        <button className='btn btn-ghost' onClick={onClose}>Keep it</button>
        <button className='btn btn-danger' onClick={handleConfirm} disabled={loading}>{loading && <Spinner />} {confirmLabel}</button>
      </div>
    </Modal>
  )
}

export default ConfirmModal

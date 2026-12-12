import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { IoChevronDown, IoLogOutOutline, IoTicketOutline } from 'react-icons/io5'
import { useAppDispatch, useAppSelector } from '../redux/store'
import { logout } from '../redux/userSlice'

const ProfileMenu = () => {
  const { userData } = useAppSelector((state) => state.user)
  const dispatch = useAppDispatch()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // close on outside click / Esc
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleLogOut = () => {
    dispatch(logout())
    toast.success('Logged out')
  }

  const initial = userData?.name.slice(0, 1).toUpperCase()

  return (
    <div ref={ref} className='relative'>
      <button className='flex items-center gap-3 rounded-xl py-1 pl-1 pr-2 transition hover:bg-neutral-100 dark:hover:bg-neutral-800'
        onClick={() => setOpen((prev) => !prev)} aria-haspopup='menu' aria-expanded={open}>
        <span className='grid size-9 place-items-center rounded-full bg-neutral-900 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900'>{initial}</span>
        <span className='text-left leading-tight'>
          <span className='block text-sm font-medium'>{userData?.name}</span>
          <span className='block text-xs capitalize text-neutral-500'>{userData?.role}</span>
        </span>
        <IoChevronDown className={`text-neutral-400 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role='menu' className='card absolute right-0 top-full mt-2 w-64 animate-pop overflow-hidden p-1.5 shadow-xl dark:shadow-black/50'>
          <div className='flex items-center gap-3 px-3 py-3'>
            <span className='grid size-10 shrink-0 place-items-center rounded-full bg-neutral-900 font-semibold text-white dark:bg-white dark:text-neutral-900'>{initial}</span>
            <div className='min-w-0'>
              <p className='truncate text-sm font-semibold'>{userData?.name}</p>
              <p className='truncate text-xs text-neutral-500'>{userData?.email}</p>
            </div>
          </div>
          <div className='my-1 h-px bg-neutral-200 dark:bg-neutral-800' />
          <Link to='/bookings' role='menuitem' onClick={() => setOpen(false)}
            className='flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition hover:bg-neutral-100 dark:hover:bg-neutral-800'>
            <IoTicketOutline size={17} /> My Bookings
          </Link>
          <button role='menuitem' onClick={handleLogOut}
            className='flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-red-500 transition hover:bg-red-500/10'>
            <IoLogOutOutline size={17} /> Log out
          </button>
        </div>
      )}
    </div>
  )
}

export default ProfileMenu

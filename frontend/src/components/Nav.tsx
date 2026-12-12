import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import { IoLogOutOutline, IoMenu, IoClose } from 'react-icons/io5'
import { useAppDispatch, useAppSelector } from '../redux/store'
import { logout } from '../redux/userSlice'
import ThemeToggle from './ThemeToggle'
import Logo from './Logo'

const links = [
  { to: '/', label: 'Events' },
  { to: '/bookings', label: 'My Bookings' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive
    ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'}`

const Nav = () => {
  const { userData } = useAppSelector((state) => state.user)
  const dispatch = useAppDispatch()
  const [open, setOpen] = useState(false)

  const handleLogOut = () => {
    dispatch(logout())
    toast.success('Logged out')
  }

  return (
    <header className='sticky top-0 z-40 border-b border-neutral-200 bg-white/80 backdrop-blur-lg dark:border-neutral-800 dark:bg-neutral-950/80'>
      <nav className='mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6'>
        <Logo />

        <div className='hidden items-center gap-1 md:flex'>
          {links.map((link) => <NavLink key={link.to} to={link.to} end className={linkClass}>{link.label}</NavLink>)}
        </div>

        <div className='ml-auto flex items-center gap-2'>
          <ThemeToggle />
          <div className='hidden items-center gap-3 border-l border-neutral-200 pl-3 md:flex dark:border-neutral-800'>
            <div className='grid size-9 place-items-center rounded-full bg-neutral-900 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900'>
              {userData?.name.slice(0, 1).toUpperCase()}
            </div>
            <div className='leading-tight'>
              <p className='text-sm font-medium'>{userData?.name}</p>
              <p className='text-xs capitalize text-neutral-500'>{userData?.role}</p>
            </div>
            <button className='icon-btn' onClick={handleLogOut} title='Log out' aria-label='Log out'><IoLogOutOutline size={19} /></button>
          </div>
          <button className='icon-btn md:hidden' onClick={() => setOpen((prev) => !prev)} aria-label='Menu'>
            {open ? <IoClose size={20} /> : <IoMenu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className='animate-fade space-y-1 border-t border-neutral-200 p-4 md:hidden dark:border-neutral-800' onClick={() => setOpen(false)}>
          {links.map((link) => <NavLink key={link.to} to={link.to} end className={(s) => `block ${linkClass(s)}`}>{link.label}</NavLink>)}
          <div className='flex items-center justify-between pt-3'>
            <p className='text-sm'>{userData?.name} <span className='text-neutral-500 capitalize'>· {userData?.role}</span></p>
            <button className='btn btn-ghost py-2' onClick={handleLogOut}><IoLogOutOutline /> Log out</button>
          </div>
        </div>
      )}
    </header>
  )
}

export default Nav

import { Outlet } from 'react-router-dom'
import Nav from './Nav'
import { currentYear } from '../utils/format'

const Layout = () => (
  <div className='flex min-h-screen flex-col'>
    <Nav />
    <main className='mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6'>
      <Outlet />
    </main>
    <footer className='border-t border-neutral-200 py-6 text-center text-xs text-neutral-500 dark:border-neutral-800'>
      © {currentYear} Ticketly · Book the moments that matter
    </footer>
  </div>
)

export default Layout

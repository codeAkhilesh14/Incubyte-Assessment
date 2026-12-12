import type { ReactNode } from 'react'
import { IoBasketballOutline, IoMicOutline, IoMusicalNotesOutline } from 'react-icons/io5'
import ThemeToggle from './ThemeToggle'
import Logo from './Logo'
import { currentYear } from '../utils/format'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

const highlights = [
  { icon: IoMusicalNotesOutline, text: 'Live concerts & festivals' },
  { icon: IoMicOutline, text: 'Tech conferences & talks' },
  { icon: IoBasketballOutline, text: 'Sports, theatre & comedy' },
]

// split screen: brand panel on the left (desktop only), form on the right
const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => (
  <div className='grid min-h-screen lg:grid-cols-2'>
    <aside className='relative hidden overflow-hidden bg-neutral-950 p-12 text-white lg:flex lg:flex-col'>
      <div className='pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-neutral-700/30 blur-3xl' />
      <div className='pointer-events-none absolute -bottom-40 -left-20 size-[28rem] rounded-full bg-neutral-500/10 blur-3xl' />
      <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:48px_48px]' />

      <Logo className='relative [&>span]:bg-white [&>span]:text-neutral-900' />

      <div className='relative my-auto max-w-md'>
        <h2 className='text-5xl font-bold leading-tight tracking-tight'>
          Your seat at every <span className='text-neutral-400'>unforgettable</span> moment.
        </h2>
        <p className='mt-5 text-neutral-400'>Discover what's happening around you and book tickets in seconds.</p>
        <ul className='mt-10 space-y-4'>
          {highlights.map(({ icon: Icon, text }) => (
            <li key={text} className='flex items-center gap-3 text-sm text-neutral-300'>
              <span className='grid size-9 place-items-center rounded-xl border border-neutral-800 bg-neutral-900'><Icon size={17} /></span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <p className='relative text-xs text-neutral-500'>© {currentYear} Ticketly</p>
    </aside>

    <section className='relative flex items-center justify-center p-6'>
      <div className='absolute right-4 top-4'><ThemeToggle /></div>
      <div className='w-full max-w-sm animate-fade'>
        <Logo className='mb-10 lg:hidden' />
        <h1 className='text-3xl font-bold tracking-tight'>{title}</h1>
        <p className='mb-8 mt-2 text-sm text-neutral-500 dark:text-neutral-400'>{subtitle}</p>
        {children}
      </div>
    </section>
  </div>
)

export default AuthLayout

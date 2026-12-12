import { Link } from 'react-router-dom'
import { IoTicket } from 'react-icons/io5'

const Logo = ({ className = '' }: { className?: string }) => (
  <Link to='/' className={`flex items-center gap-2 text-lg font-bold tracking-tight ${className}`}>
    <span className='grid size-8 place-items-center rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'>
      <IoTicket size={17} />
    </span>
    Ticketly
  </Link>
)

export default Logo

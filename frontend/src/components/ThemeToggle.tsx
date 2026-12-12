import { IoMoonOutline, IoSunnyOutline } from 'react-icons/io5'
import useTheme from '../customHooks/useTheme'

const ThemeToggle = () => {
  const { dark, toggle } = useTheme()
  return (
    <button className='icon-btn' onClick={toggle} aria-label='Toggle theme' title={dark ? 'Light mode' : 'Dark mode'}>
      {dark ? <IoSunnyOutline size={18} /> : <IoMoonOutline size={18} />}
    </button>
  )
}

export default ThemeToggle

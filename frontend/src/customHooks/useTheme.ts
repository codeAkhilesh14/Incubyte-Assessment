import { useEffect, useState } from 'react'

const useTheme = () => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.theme = dark ? 'dark' : 'light'
  }, [dark])

  return { dark, toggle: () => setDark((prev) => !prev) }
}

export default useTheme

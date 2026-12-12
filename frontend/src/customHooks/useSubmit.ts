import { useState } from 'react'
import { toast } from 'react-toastify'
import { errorMessage } from '../utils/api'

// wraps an async action with a loading flag and a toast on failure
const useSubmit = <A extends unknown[]>(action: (...args: A) => Promise<unknown>) => {
  const [loading, setLoading] = useState(false)

  const run = async (...args: A) => {
    setLoading(true)
    try {
      await action(...args)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return [run, loading] as const
}

export default useSubmit

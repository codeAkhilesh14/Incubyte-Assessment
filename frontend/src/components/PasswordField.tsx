import { useState, type InputHTMLAttributes } from 'react'
import { IoEyeOffOutline, IoEyeOutline } from 'react-icons/io5'
import Field from './Field'

type PasswordFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string }

const PasswordField = ({ label, ...props }: PasswordFieldProps) => {
  const [show, setShow] = useState(false)
  return (
    <Field label={label}>
      <div className='relative'>
        <input className='input pr-11' type={show ? 'text' : 'password'} {...props} />
        <button type='button' className='absolute inset-y-0 right-0 grid w-11 place-items-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
          onClick={() => setShow((prev) => !prev)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
        </button>
      </div>
    </Field>
  )
}

export default PasswordField

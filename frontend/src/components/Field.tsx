import type { InputHTMLAttributes, ReactNode } from 'react'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; children?: ReactNode }

// label + input; pass children (e.g. a <select>) to render something other than an <input>
const Field = ({ label, children, className = '', ...props }: FieldProps) => (
  <label className={`block space-y-1.5 ${className}`}>
    <span className='text-xs font-medium text-neutral-500 dark:text-neutral-400'>{label}</span>
    {children ?? <input className='input' {...props} />}
  </label>
)

export default Field

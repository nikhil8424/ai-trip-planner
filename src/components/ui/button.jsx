import React from 'react'
import { twMerge } from 'tailwind-merge'

const base = 'inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none'
const variants = {
  default: 'bg-blue-600 text-white hover:bg-blue-700',
  outline: 'border border-gray-300 bg-transparent hover:bg-gray-50',
}
const sizes = {
  default: 'h-10 px-4 py-2 rounded-lg',
  icon: 'h-10 w-10 rounded-lg',
}

export const Button = React.forwardRef(function Button({ className, variant = 'default', size = 'default', ...props }, ref) {
  return (
    <button ref={ref} className={twMerge(base, variants[variant], sizes[size], className)} {...props} />
  )
})

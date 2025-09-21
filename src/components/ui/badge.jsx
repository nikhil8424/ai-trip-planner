import React from 'react'
import { twMerge } from 'tailwind-merge'

export function Badge({ className, variant = 'default', ...props }) {
  const styles = variant === 'outline'
    ? 'border border-gray-300 text-gray-700 bg-transparent'
    : 'bg-gray-100 text-gray-800'
  return <span className={twMerge('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', styles, className)} {...props} />
}

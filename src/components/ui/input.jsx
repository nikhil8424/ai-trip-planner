import React from 'react'
import { twMerge } from 'tailwind-merge'

export function Input({ className, ...props }) {
  return (
    <input
      className={twMerge('flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500', className)}
      {...props}
    />
  )
}

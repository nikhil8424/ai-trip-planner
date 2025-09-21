import React from 'react'
import { twMerge } from 'tailwind-merge'

export function Separator({ className }) {
  return <hr className={twMerge('border-t border-gray-200', className)} />
}

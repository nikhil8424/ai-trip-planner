import React from 'react'
import { twMerge } from 'tailwind-merge'

export function Card({ className, ...props }) {
  return <div className={twMerge('rounded-xl border bg-white', className)} {...props} />
}
export function CardHeader({ className, ...props }) {
  return <div className={twMerge('p-6 border-b', className)} {...props} />
}
export function CardContent({ className, ...props }) {
  return <div className={twMerge('p-6', className)} {...props} />
}
export function CardTitle({ className, ...props }) {
  return <h3 className={twMerge('text-lg font-semibold', className)} {...props} />
}

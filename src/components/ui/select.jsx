import React, { createContext, useContext, useMemo } from 'react'
import { twMerge } from 'tailwind-merge'

const SelectCtx = createContext(null)

function flattenItems(children, acc = []) {
  React.Children.forEach(children, (child) => {
    if (!child || typeof child !== 'object') return
    const type = child.type
    const isItem = type && (type.displayName === 'SelectItem')
    if (isItem) {
      const { value, children: label } = child.props
      acc.push({ value, label })
    } else if (child.props && child.props.children) {
      flattenItems(child.props.children, acc)
    }
  })
  return acc
}

export function Select({ value, onValueChange, children }) {
  const items = useMemo(() => flattenItems(children, []), [children])
  const ctx = useMemo(() => ({ value, onValueChange, items }), [value, onValueChange, items])
  return (
    <SelectCtx.Provider value={ctx}>
      {children}
    </SelectCtx.Provider>
  )
}

export function SelectTrigger({ className, children }) {
  const ctx = useContext(SelectCtx)
  if (!ctx) return null
  const { value, onValueChange, items } = ctx
  return (
    <select
      className={twMerge('h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500', className)}
      value={value ?? ''}
      onChange={(e) => onValueChange?.(e.target.value)}
    >
      <option value="" disabled hidden>Select…</option>
      {items.map((it) => (
        <option key={it.value} value={it.value}>{it.label}</option>
      ))}
    </select>
  )
}

export function SelectValue(props) {
  // No-op placeholder to satisfy API
  return null
}

export function SelectContent({ children }) {
  // No separate popup; items are rendered inside <select> by SelectTrigger
  return <>{children}</>
}

export function SelectItem({ children }) {
  // Only used for configuration discovery in Select; rendered as <option> in SelectTrigger
  return <>{children}</>
}
SelectItem.displayName = 'SelectItem'

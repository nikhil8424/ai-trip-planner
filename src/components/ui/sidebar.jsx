import React, { createContext, useContext, useState } from 'react'
import { twMerge } from 'tailwind-merge'

const SidebarCtx = createContext({ open: true, toggle: () => {} })

export function SidebarProvider({ children }) {
  const [open, setOpen] = useState(true)
  const toggle = () => setOpen((v) => !v)
  return (
    <SidebarCtx.Provider value={{ open, toggle }}>
      {children}
    </SidebarCtx.Provider>
  )
}

export function Sidebar({ className = '', ...props }) {
  const { open } = useContext(SidebarCtx)
  return (
    <aside
      className={twMerge(
        'hidden lg:flex lg:w-72 shrink-0 flex-col bg-white',
        open ? '' : '',
        className
      )}
      {...props}
    />
  )
}

export function SidebarHeader({ className = '', ...props }) {
  return <div className={twMerge('p-4', className)} {...props} />
}
export function SidebarFooter({ className = '', ...props }) {
  return <div className={twMerge('mt-auto p-4', className)} {...props} />
}
export function SidebarContent({ className = '', ...props }) {
  return <div className={twMerge('flex-1', className)} {...props} />
}

export function SidebarGroup({ className = '', ...props }) {
  return <div className={twMerge('mb-4', className)} {...props} />
}
export function SidebarGroupLabel({ className = '', ...props }) {
  return <div className={twMerge('px-4 py-2 text-xs uppercase tracking-wider text-gray-600', className)} {...props} />
}
export function SidebarGroupContent({ className = '', ...props }) {
  return <div className={twMerge('', className)} {...props} />
}

export function SidebarMenu({ className = '', ...props }) {
  return <ul className={twMerge('space-y-1', className)} {...props} />
}
export function SidebarMenuItem({ className = '', ...props }) {
  return <li className={twMerge('', className)} {...props} />
}
export function SidebarMenuButton({ className = '', asChild = false, children, ...props }) {
  const classes = twMerge('w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50', className)
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, { className: twMerge(children.props.className, classes) })
  }
  return <button className={classes} {...props}>{children}</button>
}

export function SidebarTrigger({ className = '', ...props }) {
  const { toggle } = useContext(SidebarCtx)
  return (
    <button
      type="button"
      onClick={toggle}
      className={twMerge('inline-flex items-center rounded-md border px-2 py-1 text-sm', className)}
      {...props}
    >
      ☰
    </button>
  )
}

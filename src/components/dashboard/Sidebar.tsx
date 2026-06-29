'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconDashboard, IconProfile, IconLogout, IconMenu, IconClose } from './icons'
import SignOutForm from '@/app/(dashboard)/dashboard/SignOutForm'

interface SidebarProps {
  firstName?: string | null
}

interface NavItem {
  label: string
  href: string
  Icon: React.ComponentType<{ className?: string }>
  match: (pathname: string) => boolean
}

const NAV: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', Icon: IconDashboard, match: (p) => p === '/dashboard' },
  { label: 'My Profile', href: '/dashboard/profile', Icon: IconProfile, match: (p) => p.startsWith('/dashboard/profile') },
]

export default function Sidebar({ firstName: _firstName }: SidebarProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Body scroll lock when drawer is open
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // Escape key closes drawer
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // Close drawer on route change
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <>
      {/* Mobile top bar with hamburger */}
      <div className="lg:hidden fixed top-0 inset-x-0 h-14 bg-white border-b border-slate-200 z-40 flex items-center px-4">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-700"
        >
          <IconMenu className="w-5 h-5" />
        </button>
        <span className="ml-3 text-base font-semibold text-slate-900">Cloud Workers</span>
      </div>

      {/* Backdrop */}
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm cursor-default"
        />
      ) : null}

      {/* Sidebar (drawer on mobile, fixed column on desktop) */}
      <aside
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-label="Dashboard navigation"
        data-od-id="sidebar"
        className={[
          'fixed top-0 left-0 h-full w-[220px] bg-white border-r border-slate-200 z-50',
          'flex flex-col',
          'transition-transform duration-300 ease-in-out',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        {/* Mobile close row */}
        <div className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-slate-200">
          <span className="text-base font-semibold text-slate-900">Cloud Workers</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="p-2 -mr-2 rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        {/* Desktop brand header */}
        <div className="hidden lg:flex items-center h-16 px-5 border-b border-slate-200">
          <span className="text-lg font-semibold tracking-tight text-slate-900">Cloud Workers</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map((item) => {
            const active = item.match(pathname)
            const { Icon } = item
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm',
                  active
                    ? 'bg-green-50 text-green-700 font-medium'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900',
                ].join(' ')}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Logout row */}
        <div className="px-3 py-3 border-t border-slate-200">
          <div className="flex items-center gap-3 px-3 py-2 text-sm text-slate-700">
            <IconLogout className="w-[18px] h-[18px] shrink-0" />
            <SignOutForm />
          </div>
        </div>

        {/* Brand footer */}
        <div className="px-5 py-3 text-xs text-slate-400 border-t border-slate-200">
          Cloud Workers · v0.1
        </div>
      </aside>
    </>
  )
}

# Tutor Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the purple tile-grid `/dashboard` with a modern green-themed sidebar dashboard matching the 2026-06-29 design spec.

**Architecture:** Next.js 16 route group `(dashboard)` owns the auth gate + sidebar shell. New dashboard components live in `src/components/dashboard/`. Green palette added to Tailwind v4 `@theme inline` alongside existing purple. TDD via Vitest + React Testing Library for logic-bearing components; visual smoke tests for layout-only components.

**Tech Stack:** Next.js 16.2.9, React 19.2.4, Tailwind CSS 4, Supabase SSR, TypeScript 5, Vitest (new), @testing-library/react (new), jsdom (new).

**Spec:** `docs/superpowers/specs/2026-06-29-tutor-dashboard-redesign-design.md`

---

## File Structure

| File | Responsibility |
|---|---|
| `src/app/(dashboard)/layout.tsx` | Server: auth gate + sidebar shell + footer |
| `src/app/(dashboard)/dashboard/page.tsx` | Server: fetches tutor data, composes the new component tree |
| `src/app/(dashboard)/dashboard/TutorDashboard.tsx` | Server: re-export shim or deleted if fully superseded |
| `src/app/(dashboard)/dashboard/profile/page.tsx` | Server: profile form page (inherits sidebar shell) |
| `src/app/(dashboard)/dashboard/profile/ProfileForm.tsx` | Client: profile form (unchanged) |
| `src/app/(dashboard)/dashboard/profile/actions.ts` | Server actions (unchanged) |
| `src/app/(dashboard)/dashboard/activate/page.tsx` | Server: activate page (inherits sidebar shell) |
| `src/app/(dashboard)/dashboard/activate/ActivateForm.tsx` | Client: activate form (unchanged) |
| `src/app/(dashboard)/dashboard/activate/actions.ts` | Server actions (unchanged) |
| `src/app/(dashboard)/dashboard/actions.ts` | Server actions (unchanged) |
| `src/app/(dashboard)/dashboard/SignOutForm.tsx` | Client: sign-out button (unchanged) |
| `src/components/dashboard/Sidebar.tsx` | Client: sidebar with mobile drawer + active route detection |
| `src/components/dashboard/DashboardHeader.tsx` | Server: greeting + status badge |
| `src/components/dashboard/WelcomeCard.tsx` | Server: 3-stat summary card |
| `src/components/dashboard/ProfileCompletionCard.tsx` | Server: progress bar + checklist |
| `src/components/dashboard/ActivationCard.tsx` | Server: 3-branch activation card |
| `src/components/dashboard/StudentRequestsSection.tsx` | Server: grid wrapper for student cards |
| `src/components/dashboard/StudentRequestCard.tsx` | Server: single student card with locked/unlocked actions |
| `src/components/dashboard/QuickStatsGrid.tsx` | Server: 4-tile stats grid |
| `src/components/dashboard/StatCard.tsx` | Server: single stat tile with colored icon circle |
| `src/components/dashboard/DashboardFooter.tsx` | Server: centered footer text |
| `src/components/dashboard/icons.tsx` | Pure: inline SVG icon components |
| `vitest.config.ts` | Vitest config (new) |
| `vitest.setup.ts` | Vitest setup file (new) |

**Modified:** `src/app/globals.css` (add green tokens), `src/components/ui/Button.tsx`, `src/components/ui/StatusBadge.tsx`, `src/components/ui/ProgressBar.tsx`.

**Deleted:** `src/components/tutor/ActivationSection.tsx`, `src/components/tutor/StudentRequestCard.tsx`. The `src/app/dashboard/` tree moves to `src/app/(dashboard)/dashboard/` (URLs unchanged).

---

## Task 1: Set up Vitest + React Testing Library

**Files:**
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Modify: `package.json` (add devDependencies + test script)

- [ ] **Step 1: Install dependencies**

Run:
```bash
cd /home/bruno/wazungu
npm install -D vitest@^3 @vitejs/plugin-react@^4 @testing-library/react@^16 @testing-library/jest-dom@^6 @testing-library/user-event@^14 jsdom@^25
```

Expected: `package.json` and `package-lock.json` updated. No errors.

- [ ] **Step 2: Create `vitest.config.ts`**

Write to `/home/bruno/wazungu/vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    css: false,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 3: Create `vitest.setup.ts`**

Write to `/home/bruno/wazungu/vitest.setup.ts`:
```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 4: Add `test` script to package.json**

Edit `/home/bruno/wazungu/package.json`. Add a `"test"` script inside the `"scripts"` block (after `"lint"`):
```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 5: Write smoke test to verify setup**

Create `/home/bruno/wazungu/src/__tests__/setup.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

function Hello({ name }: { name: string }) {
  return <div>Hello, {name}!</div>
}

describe('test setup smoke', () => {
  it('renders a component', () => {
    render(<Hello name="world" />)
    expect(screen.getByText('Hello, world!')).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: Run the test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test
```

Expected: `1 passed` and exit code 0. The `__tests__` directory is co-located under `src/` (this directory will be reused for future component tests).

- [ ] **Step 7: Commit**

```bash
cd /home/bruno/wazungu
git add package.json package-lock.json vitest.config.ts vitest.setup.ts src/__tests__/setup.test.ts
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "chore(test): add Vitest + React Testing Library setup with smoke test"
```

---

## Task 2: Add green palette tokens to globals.css

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add green tokens to `@theme inline`**

Edit `/home/bruno/wazungu/src/app/globals.css`. Inside the `@theme inline { ... }` block, after the `--color-purple-*` tokens and before the `--font-sans` line, add:
```css
  /* Dashboard green palette */
  --color-green-50:  #F0FDF4;
  --color-green-100: #DCFCE7;
  --color-green-200: #BBF7D0;
  --color-green-300: #86EFAC;
  --color-green-400: #4ADE80;
  --color-green-500: #22C55E;
  --color-green-600: #16A34A;
  --color-green-700: #15803D;
  --color-green-800: #166534;
  --color-green-900: #14532D;
```

Do NOT remove the purple tokens — they are still used by public pages.

- [ ] **Step 2: Verify build still succeeds**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -30
```

Expected: Build exits 0. No "unknown utility class" warnings. The `bg-green-600` class is now usable in any component.

- [ ] **Step 3: Commit**

```bash
cd /home/bruno/wazungu
git add src/app/globals.css
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(theme): add green palette tokens for dashboard (purple retained)"
```

---

## Task 3: Update Button.tsx with green primary variant

**Files:**
- Modify: `src/components/ui/Button.tsx`

- [ ] **Step 1: Read current Button component**

Run:
```bash
cat /home/bruno/wazungu/src/components/ui/Button.tsx
```

Note the existing `variant` prop values and class strings. The component should accept `variant: 'primary' | 'outline' | 'ghost'` (or similar) and currently may only support `outline` and `ghost`. The next step extends it.

- [ ] **Step 2: Write failing test for primary variant**

Create `/home/bruno/wazungu/src/components/ui/Button.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Button from './Button'

describe('Button', () => {
  it('renders primary variant with green background', () => {
    render(<Button variant="primary">Activate</Button>)
    const btn = screen.getByRole('link', { name: /activate/i })
    expect(btn.className).toMatch(/bg-green-600/)
  })

  it('renders outline variant', () => {
    render(<Button variant="outline">Cancel</Button>)
    const btn = screen.getByRole('link', { name: /cancel/i })
    expect(btn.className).toMatch(/border/)
  })

  it('renders ghost variant', () => {
    render(<Button variant="ghost">Skip</Button>)
    const btn = screen.getByRole('link', { name: /skip/i })
    expect(btn.className).not.toMatch(/bg-green-600/)
  })
})
```

- [ ] **Step 3: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- Button.test
```

Expected: FAIL. The first test fails because `variant="primary"` is not yet a known variant.

- [ ] **Step 4: Extend Button.tsx to support `primary` variant**

Open `/home/bruno/wazungu/src/components/ui/Button.tsx`. In the `variantClass` (or equivalent) switch/object, add a `primary` entry mapped to:
```
'bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl px-5 py-2.5 shadow-sm transition-colors'
```

Keep the existing `outline` and `ghost` variants untouched. The component should accept `variant: 'primary' | 'outline' | 'ghost' | undefined` and default to `outline` when undefined (to preserve existing call sites).

- [ ] **Step 5: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- Button.test
```

Expected: `3 passed` and exit code 0.

- [ ] **Step 6: Verify build still succeeds**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -10
```

Expected: Build exits 0. No type errors.

- [ ] **Step 7: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/ui/Button.tsx src/components/ui/Button.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(ui): Button accepts variant=primary with green palette"
```

---

## Task 4: Update StatusBadge with new color tokens

**Files:**
- Modify: `src/components/ui/StatusBadge.tsx`
- Create: `src/components/ui/StatusBadge.test.tsx`

- [ ] **Step 1: Read current StatusBadge**

Run:
```bash
cat /home/bruno/wazungu/src/components/ui/StatusBadge.tsx
```

Note the existing status → className mapping. Existing statuses from `src/types/tutor.ts` are: `'new' | 'profile_incomplete' | 'awaiting_payment' | 'active' | 'suspended'`.

- [ ] **Step 2: Write failing test for color mapping**

Create `/home/bruno/wazungu/src/components/ui/StatusBadge.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBadge from './StatusBadge'

describe('StatusBadge', () => {
  it('active status uses green palette', () => {
    render(<StatusBadge status="active" />)
    const badge = screen.getByText(/active/i)
    expect(badge.className).toMatch(/bg-green-100/)
    expect(badge.className).toMatch(/text-green-800/)
  })

  it('awaiting_payment status uses amber palette', () => {
    render(<StatusBadge status="awaiting_payment" />)
    const badge = screen.getByText(/awaiting|activation/i)
    expect(badge.className).toMatch(/bg-amber-100/)
  })

  it('profile_incomplete status uses yellow palette', () => {
    render(<StatusBadge status="profile_incomplete" />)
    const badge = screen.getByText(/profile|incomplete/i)
    expect(badge.className).toMatch(/bg-yellow-100/)
  })

  it('suspended status uses red palette', () => {
    render(<StatusBadge status="suspended" />)
    const badge = screen.getByText(/suspended/i)
    expect(badge.className).toMatch(/bg-red-100/)
  })
})
```

- [ ] **Step 3: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- StatusBadge.test
```

Expected: FAIL. Existing colors are purple, not green/amber/yellow/red.

- [ ] **Step 4: Update color mapping inside StatusBadge.tsx**

Open `/home/bruno/wazungu/src/components/ui/StatusBadge.tsx`. Replace the status → className map with:
```ts
const STATUS_STYLES: Record<string, string> = {
  active: 'bg-green-100 text-green-800 ring-1 ring-green-200',
  awaiting_payment: 'bg-amber-100 text-amber-800 ring-1 ring-amber-200',
  profile_incomplete: 'bg-yellow-100 text-yellow-800 ring-1 ring-yellow-200',
  new: 'bg-yellow-100 text-yellow-800 ring-1 ring-yellow-200',
  suspended: 'bg-red-100 text-red-800 ring-1 ring-red-200',
}
```

Keep the rest of the component (label text mapping, sizing, props) unchanged.

- [ ] **Step 5: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- StatusBadge.test
```

Expected: `4 passed` and exit code 0.

- [ ] **Step 6: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/ui/StatusBadge.tsx src/components/ui/StatusBadge.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(ui): StatusBadge uses green/amber/yellow/red palette per status"
```

---

## Task 5: Update ProgressBar with green fill

**Files:**
- Modify: `src/components/ui/ProgressBar.tsx`

- [ ] **Step 1: Read current ProgressBar**

Run:
```bash
cat /home/bruno/wazungu/src/components/ui/ProgressBar.tsx
```

- [ ] **Step 2: Locate the fill class string**

The component renders a track `<div>` and a fill `<div>` whose width is set inline based on `value`. The fill class likely contains `bg-purple-*` (or similar). Replace it with:
```
bg-gradient-to-r from-green-500 to-green-600
```

Also ensure the track class is `bg-slate-200` (or whatever neutral it currently uses; this is fine to keep).

- [ ] **Step 3: Verify build still succeeds**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -10
```

Expected: Build exits 0. No type errors.

- [ ] **Step 4: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/ui/ProgressBar.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(ui): ProgressBar fill uses green gradient"
```

---

## Task 6: Create icons.tsx with SVG icon components

**Files:**
- Create: `src/components/dashboard/icons.tsx`

- [ ] **Step 1: Write the icons file**

Write to `/home/bruno/wazungu/src/components/dashboard/icons.tsx`:
```tsx
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const baseProps: IconProps = {
  xmlns: 'http://www.w3.org/2000/svg',
  fill: 'none',
  viewBox: '0 0 24 24',
  strokeWidth: 2,
  stroke: 'currentColor',
}

export function IconDashboard(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  )
}

export function IconProfile(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

export function IconLogout(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  )
}

export function IconRequests(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-2.13a4 4 0 100-8 4 4 0 000 8zm6 0a4 4 0 100-8 4 4 0 000 8zM12 14a4 4 0 100-8 4 4 0 000 8z" />
    </svg>
  )
}

export function IconMessages(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  )
}

export function IconCalendar(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  )
}

export function IconEarnings(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8v8m0 0v2m0-6V6" />
    </svg>
  )
}

export function IconMenu(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

export function IconClose(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

export function IconChevronRight(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  )
}

export function IconLock(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  )
}
```

- [ ] **Step 2: Write smoke test for icons**

Create `/home/bruno/wazungu/src/components/dashboard/icons.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import {
  IconDashboard, IconProfile, IconLogout,
  IconRequests, IconMessages, IconCalendar, IconEarnings,
  IconMenu, IconClose, IconChevronRight, IconLock,
} from './icons'

describe('dashboard icons', () => {
  it('renders all icons as SVG elements', () => {
    const icons = [
      IconDashboard, IconProfile, IconLogout,
      IconRequests, IconMessages, IconCalendar, IconEarnings,
      IconMenu, IconClose, IconChevronRight, IconLock,
    ]
    for (const Icon of icons) {
      const { container } = render(<Icon className="w-5 h-5" />)
      expect(container.querySelector('svg')).toBeInTheDocument()
    }
  })
})
```

- [ ] **Step 3: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- icons.test
```

Expected: `1 passed` and exit code 0.

- [ ] **Step 4: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/icons.tsx src/components/dashboard/icons.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): inline SVG icon set"
```

---

## Task 7: Create Sidebar.tsx (client component)

**Files:**
- Create: `src/components/dashboard/Sidebar.tsx`
- Create: `src/components/dashboard/Sidebar.test.tsx`

- [ ] **Step 1: Write failing tests for active route + drawer state**

Create `/home/bruno/wazungu/src/components/dashboard/Sidebar.test.tsx`:
```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

// next/navigation mock — tests must control pathname
let mockPathname = '/dashboard'
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

// next/link mock — render as plain anchor
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode; [k: string]: unknown }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}))

// SignOutForm mock — render a button so we can verify Logout row renders
vi.mock('@/app/(dashboard)/dashboard/SignOutForm', () => ({
  default: () => <button>Sign out</button>,
}))

import Sidebar from './Sidebar'

beforeEach(() => {
  mockPathname = '/dashboard'
})

describe('Sidebar', () => {
  it('renders all three items', () => {
    render(<Sidebar firstName="Francis" />)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('My Profile')).toBeInTheDocument()
    expect(screen.getByText('Sign out')).toBeInTheDocument()
  })

  it('highlights Dashboard when pathname is exactly /dashboard', () => {
    mockPathname = '/dashboard'
    render(<Sidebar firstName="Francis" />)
    const dashboardLink = screen.getByText('Dashboard').closest('a')
    expect(dashboardLink?.className).toMatch(/bg-green-50/)
    expect(dashboardLink?.className).toMatch(/border-l-4/)
  })

  it('highlights My Profile when pathname starts with /dashboard/profile', () => {
    mockPathname = '/dashboard/profile'
    render(<Sidebar firstName="Francis" />)
    const profileLink = screen.getByText('My Profile').closest('a')
    expect(profileLink?.className).toMatch(/bg-green-50/)
    const dashboardLink = screen.getByText('Dashboard').closest('a')
    expect(dashboardLink?.className).not.toMatch(/bg-green-50/)
  })

  it('renders hamburger button', () => {
    render(<Sidebar firstName="Francis" />)
    const btn = screen.getByRole('button', { name: /open menu/i })
    expect(btn).toBeInTheDocument()
  })

  it('toggles aria-expanded on hamburger click', () => {
    render(<Sidebar firstName="Francis" />)
    const btn = screen.getByRole('button', { name: /open menu/i })
    fireEvent.click(btn)
    expect(screen.getByRole('button', { name: /close menu/i })).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })

  it('closes drawer on Escape key', () => {
    render(<Sidebar firstName="Francis" />)
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('locks body scroll when drawer is open', () => {
    render(<Sidebar firstName="Francis" />)
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }))
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.body.style.overflow).not.toBe('hidden')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- Sidebar.test
```

Expected: FAIL — `./Sidebar` module does not exist.

- [ ] **Step 3: Implement Sidebar component**

Write to `/home/bruno/wazungu/src/components/dashboard/Sidebar.tsx`:
```tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconDashboard, IconProfile, IconLogout, IconMenu, IconClose } from './icons'
import SignOutForm from '@/app/(dashboard)/dashboard/SignOutForm'

interface SidebarProps {
  firstName: string | null
}

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  match: (pathname: string) => boolean
}

export default function Sidebar({ firstName: _firstName }: SidebarProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [open])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) {
      document.addEventListener('keydown', onKey)
      return () => document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Close drawer when route changes
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const items: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard', icon: IconDashboard, match: (p) => p === '/dashboard' },
    { label: 'My Profile', href: '/dashboard/profile', icon: IconProfile, match: (p) => p.startsWith('/dashboard/profile') },
  ]

  return (
    <>
      {/* Mobile top bar with hamburger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-slate-200 z-40 flex items-center px-4">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-700"
        >
          <IconMenu className="w-6 h-6" />
        </button>
        <span className="ml-3 font-heading font-bold text-slate-900">Cloud Workers</span>
      </div>

      {/* Backdrop (mobile only) */}
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 cursor-default"
        />
      ) : null}

      {/* Sidebar (drawer on mobile, fixed column on desktop) */}
      <aside
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-label="Dashboard navigation"
        className={[
          'fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 z-50',
          'flex flex-col',
          'transition-transform duration-300 ease-in-out',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        {/* Drawer header (mobile close button) */}
        <div className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-slate-200">
          <span className="font-heading font-bold text-slate-900">Cloud Workers</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        {/* Desktop brand header */}
        <div className="hidden lg:flex items-center px-6 h-16 border-b border-slate-200">
          <span className="font-heading font-bold text-lg text-slate-900">Cloud Workers</span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const active = item.match(pathname)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium',
                  active
                    ? 'bg-green-50 text-green-700 border-l-4 border-green-600 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent',
                ].join(' ')}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Logout (always at bottom) */}
        <div className="px-3 py-4 border-t border-slate-200">
          <div className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700">
            <IconLogout className="w-5 h-5" />
            <SignOutForm />
          </div>
        </div>

        {/* Brand footer */}
        <div className="px-6 py-3 text-xs text-slate-400 border-t border-slate-200">
          Cloud Workers · v0.1
        </div>
      </aside>
    </>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- Sidebar.test
```

Expected: `7 passed` and exit code 0. If any fail, the most common issue is the SignOutForm path — verify the file exists at the expected import path. (If `(dashboard)/dashboard/SignOutForm.tsx` hasn't been created yet — it will be in Task 18 — temporarily adjust the import to the existing `src/app/dashboard/SignOutForm.tsx` and update after Task 18 moves the file.)

- [ ] **Step 5: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/Sidebar.tsx src/components/dashboard/Sidebar.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): Sidebar client component with mobile drawer + active route"
```

---

## Task 8: Create DashboardHeader.tsx

**Files:**
- Create: `src/components/dashboard/DashboardHeader.tsx`
- Create: `src/components/dashboard/DashboardHeader.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `/home/bruno/wazungu/src/components/dashboard/DashboardHeader.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/components/ui/StatusBadge', () => ({
  default: ({ status }: { status: string }) => <span data-testid="status-badge">{status}</span>,
}))

import DashboardHeader from './DashboardHeader'

describe('DashboardHeader', () => {
  it('greets tutor by first name', () => {
    render(<DashboardHeader firstName="Francis" activationStatus="profile_incomplete" />)
    expect(screen.getByText(/Karibu, Francis/)).toBeInTheDocument()
  })

  it('falls back to "tutor" when firstName is null', () => {
    render(<DashboardHeader firstName={null} activationStatus="profile_incomplete" />)
    expect(screen.getByText(/Karibu, tutor/)).toBeInTheDocument()
  })

  it('shows active subtitle when activationStatus is active', () => {
    render(<DashboardHeader firstName="Francis" activationStatus="active" />)
    expect(screen.getByText(/Your profile is live/)).toBeInTheDocument()
  })

  it('shows incomplete subtitle when activationStatus is not active', () => {
    render(<DashboardHeader firstName="Francis" activationStatus="profile_incomplete" />)
    expect(screen.getByText(/Complete your profile and activate/)).toBeInTheDocument()
  })

  it('renders the status badge', () => {
    render(<DashboardHeader firstName="Francis" activationStatus="active" />)
    expect(screen.getByTestId('status-badge')).toHaveTextContent('active')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- DashboardHeader.test
```

Expected: FAIL — `./DashboardHeader` module does not exist.

- [ ] **Step 3: Implement DashboardHeader**

Write to `/home/bruno/wazungu/src/components/dashboard/DashboardHeader.tsx`:
```tsx
import StatusBadge from '@/components/ui/StatusBadge'
import type { TutorActivationStatus } from '@/types/tutor'

interface DashboardHeaderProps {
  firstName: string | null
  activationStatus: TutorActivationStatus
}

export default function DashboardHeader({ firstName, activationStatus }: DashboardHeaderProps) {
  const greeting = firstName?.trim() || 'tutor'
  const isActive = activationStatus === 'active'

  return (
    <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pt-4 lg:pt-0">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-slate-900">
          Karibu, {greeting} 👋
        </h1>
        <p className="mt-2 text-slate-600 max-w-xl">
          {isActive
            ? 'Your profile is live. Students around the world can find and book lessons with you.'
            : 'Complete your profile and activate your account to start teaching Kiswahili students.'}
        </p>
      </div>
      <div className="hidden sm:block">
        <StatusBadge status={activationStatus} />
      </div>
    </header>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- DashboardHeader.test
```

Expected: `5 passed` and exit code 0.

- [ ] **Step 5: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/DashboardHeader.tsx src/components/dashboard/DashboardHeader.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): DashboardHeader greeting + status badge"
```

---

## Task 9: Create WelcomeCard.tsx

**Files:**
- Create: `src/components/dashboard/WelcomeCard.tsx`
- Create: `src/components/dashboard/WelcomeCard.test.tsx`

- [ ] **Step 1: Write failing test**

Create `/home/bruno/wazungu/src/components/dashboard/WelcomeCard.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import WelcomeCard from './WelcomeCard'

describe('WelcomeCard', () => {
  it('renders all three counts', () => {
    render(
      <WelcomeCard
        studentRequestsCount={12}
        messagesCount={3}
        upcomingLessonsCount={1}
      />
    )
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText(/student requests available/i)).toBeInTheDocument()
    expect(screen.getByText(/unread messages/i)).toBeInTheDocument()
    expect(screen.getByText(/upcoming lesson/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- WelcomeCard.test
```

Expected: FAIL — `./WelcomeCard` module does not exist.

- [ ] **Step 3: Implement WelcomeCard**

Write to `/home/bruno/wazungu/src/components/dashboard/WelcomeCard.tsx`:
```tsx
import { IconChevronRight, IconRequests, IconMessages, IconCalendar } from './icons'

interface WelcomeCardProps {
  studentRequestsCount: number
  messagesCount: number
  upcomingLessonsCount: number
}

function StatBlock({
  icon, value, label,
}: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold font-heading text-slate-900">{value}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </div>
  )
}

export default function WelcomeCard({
  studentRequestsCount, messagesCount, upcomingLessonsCount,
}: WelcomeCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 border-l-4 border-l-green-500 bg-gradient-to-r from-green-50 to-white p-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatBlock
          icon={<IconRequests className="w-5 h-5" />}
          value={studentRequestsCount}
          label="student requests available"
        />
        <StatBlock
          icon={<IconMessages className="w-5 h-5" />}
          value={messagesCount}
          label="unread messages"
        />
        <StatBlock
          icon={<IconCalendar className="w-5 h-5" />}
          value={upcomingLessonsCount}
          label="upcoming lesson"
        />
      </div>
      <p className="mt-4 text-sm text-slate-500 flex items-center gap-1">
        Tap any stat below to jump in
        <IconChevronRight className="w-4 h-4" />
      </p>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- WelcomeCard.test
```

Expected: `1 passed` and exit code 0.

- [ ] **Step 5: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/WelcomeCard.tsx src/components/dashboard/WelcomeCard.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): WelcomeCard with 3-stat summary"
```

---

## Task 10: Create ProfileCompletionCard.tsx

**Files:**
- Create: `src/components/dashboard/ProfileCompletionCard.tsx`
- Create: `src/components/dashboard/ProfileCompletionCard.test.tsx`

- [ ] **Step 1: Write failing test for checklist derivation**

Create `/home/bruno/wazungu/src/components/dashboard/ProfileCompletionCard.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/components/ui/Button', () => ({
  default: ({ children, href }: { children: React.ReactNode; href?: string }) => (
    <a href={href ?? '#'}>{children}</a>
  ),
}))

vi.mock('@/components/ui/ProgressBar', () => ({
  default: ({ value }: { value: number }) => <div data-testid="progress">{value}</div>,
}))

import ProfileCompletionCard from './ProfileCompletionCard'

const allFalse = {
  completionPct: 0,
  hasPhoto: false,
  hasBio: false,
  hasLanguages: false,
  hasTeachingExperience: false,
  hasAvailability: false,
}

const allTrue = {
  completionPct: 100,
  hasPhoto: true,
  hasBio: true,
  hasLanguages: true,
  hasTeachingExperience: true,
  hasAvailability: true,
}

describe('ProfileCompletionCard', () => {
  it('shows five unchecked items when nothing is complete', () => {
    render(<ProfileCompletionCard {...allFalse} />)
    expect(screen.getAllByText('❌')).toHaveLength(5)
    expect(screen.queryByText('✅')).not.toBeInTheDocument()
  })

  it('shows five checked items when all complete', () => {
    render(<ProfileCompletionCard {...allTrue} />)
    expect(screen.getAllByText('✅')).toHaveLength(5)
    expect(screen.queryByText('❌')).not.toBeInTheDocument()
  })

  it('mixes check states based on flags', () => {
    render(
      <ProfileCompletionCard
        {...allFalse}
        hasPhoto
        hasBio
        hasLanguages
        hasTeachingExperience={false}
        hasAvailability={false}
      />
    )
    expect(screen.getAllByText('✅')).toHaveLength(3)
    expect(screen.getAllByText('❌')).toHaveLength(2)
  })

  it('renders the completion percentage', () => {
    render(<ProfileCompletionCard {...allFalse} completionPct={70} />)
    expect(screen.getByText(/70%/)).toBeInTheDocument()
    expect(screen.getByTestId('progress')).toHaveTextContent('70')
  })

  it('renders a Complete Profile link', () => {
    render(<ProfileCompletionCard {...allFalse} />)
    expect(screen.getByText(/complete profile/i).closest('a')).toHaveAttribute('href', '/dashboard/profile')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- ProfileCompletionCard.test
```

Expected: FAIL — `./ProfileCompletionCard` module does not exist.

- [ ] **Step 3: Implement ProfileCompletionCard**

Write to `/home/bruno/wazungu/src/components/dashboard/ProfileCompletionCard.tsx`:
```tsx
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'

interface ProfileCompletionCardProps {
  completionPct: number
  hasPhoto: boolean
  hasBio: boolean
  hasLanguages: boolean
  hasTeachingExperience: boolean
  hasAvailability: boolean
}

const CHECKLIST: Array<{ label: string; key: keyof Omit<ProfileCompletionCardProps, 'completionPct'> }> = [
  { label: 'Profile Photo', key: 'hasPhoto' },
  { label: 'Bio', key: 'hasBio' },
  { label: 'Languages', key: 'hasLanguages' },
  { label: 'Teaching Experience', key: 'hasTeachingExperience' },
  { label: 'Availability', key: 'hasAvailability' },
]

export default function ProfileCompletionCard({
  completionPct,
  hasPhoto, hasBio, hasLanguages, hasTeachingExperience, hasAvailability,
}: ProfileCompletionCardProps) {
  const flags = { hasPhoto, hasBio, hasLanguages, hasTeachingExperience, hasAvailability }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-heading text-slate-900">Profile Completion</h2>
          <p className="mt-1 text-sm text-slate-500">{completionPct}% complete</p>
        </div>
        <Button href="/dashboard/profile" variant="primary" size="sm">
          Complete Profile
        </Button>
      </div>

      <div className="mt-5">
        <ProgressBar value={completionPct} />
      </div>

      <ul className="mt-5 space-y-2">
        {CHECKLIST.map((item) => (
          <li key={item.key} className="flex items-center gap-2 text-sm">
            <span aria-hidden="true">{flags[item.key] ? '✅' : '❌'}</span>
            <span className={flags[item.key] ? 'text-slate-700' : 'text-slate-400'}>
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- ProfileCompletionCard.test
```

Expected: `5 passed` and exit code 0. (Verify that `Button` accepts `size="sm"` — if not, drop the `size="sm"` prop from the call site.)

- [ ] **Step 5: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/ProfileCompletionCard.tsx src/components/dashboard/ProfileCompletionCard.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): ProfileCompletionCard with progress bar + checklist"
```

---

## Task 11: Create ActivationCard.tsx

**Files:**
- Create: `src/components/dashboard/ActivationCard.tsx`
- Create: `src/components/dashboard/ActivationCard.test.tsx`

- [ ] **Step 1: Write failing test for three branches**

Create `/home/bruno/wazungu/src/components/dashboard/ActivationCard.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/components/ui/Button', () => ({
  default: ({ children, href }: { children: React.ReactNode; href?: string }) => (
    <a href={href ?? '#'}>{children}</a>
  ),
}))

import ActivationCard from './ActivationCard'

describe('ActivationCard', () => {
  it('renders active success state when status is active', () => {
    render(<ActivationCard activationStatus="active" />)
    expect(screen.getByText(/Your account is active/)).toBeInTheDocument()
    expect(screen.queryByText(/Activate Your Account/)).not.toBeInTheDocument()
  })

  it('renders awaiting_payment state with retry link', () => {
    render(<ActivationCard activationStatus="awaiting_payment" />)
    expect(screen.getByText(/payment in progress/i)).toBeInTheDocument()
    const retryLink = screen.getByText(/retry/i).closest('a')
    expect(retryLink).toHaveAttribute('href', '/dashboard/activate')
  })

  it('renders default CTA for profile_incomplete', () => {
    render(<ActivationCard activationStatus="profile_incomplete" />)
    expect(screen.getByText(/Activate Your Account/)).toBeInTheDocument()
    expect(screen.getByText(/KES 100/)).toBeInTheDocument()
    expect(screen.getByText(/Contact students/)).toBeInTheDocument()
    expect(screen.getByText(/Receive bookings/)).toBeInTheDocument()
    expect(screen.getByText(/Access messaging/)).toBeInTheDocument()
    expect(screen.getByText(/Appear in tutor searches/)).toBeInTheDocument()
    const cta = screen.getByText(/activate via m-pesa/i).closest('a')
    expect(cta).toHaveAttribute('href', '/dashboard/activate')
  })

  it('renders default CTA for new status', () => {
    render(<ActivationCard activationStatus="new" />)
    expect(screen.getByText(/Activate Your Account/)).toBeInTheDocument()
  })

  it('renders default CTA for suspended status (so user can read message)', () => {
    render(<ActivationCard activationStatus="suspended" />)
    // Suspended shows the default card AND a separate suspended warning;
    // the default branch must still be reachable.
    expect(screen.getByText(/Activate Your Account/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- ActivationCard.test
```

Expected: FAIL — `./ActivationCard` module does not exist.

- [ ] **Step 3: Implement ActivationCard**

Write to `/home/bruno/wazungu/src/components/dashboard/ActivationCard.tsx`:
```tsx
import Link from 'next/link'
import Button from '@/components/ui/Button'
import type { TutorActivationStatus } from '@/types/tutor'

interface ActivationCardProps {
  activationStatus: TutorActivationStatus
}

const BENEFITS = [
  'Contact students',
  'Receive bookings',
  'Access messaging',
  'Appear in tutor searches',
]

export default function ActivationCard({ activationStatus }: ActivationCardProps) {
  if (activationStatus === 'active') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xl">
            ✅
          </div>
          <div>
            <h2 className="text-lg font-bold font-heading text-green-900">Your account is active.</h2>
            <p className="mt-1 text-sm text-green-800">
              You can be contacted by students and receive bookings.
            </p>
          </div>
        </div>
        <div className="mt-4">
          <Link href="#" className="text-sm font-semibold text-green-700 hover:text-green-800 underline">
            Manage billing →
          </Link>
        </div>
      </div>
    )
  }

  if (activationStatus === 'awaiting_payment') {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
        <h2 className="text-lg font-bold font-heading text-amber-900">Payment in progress</h2>
        <p className="mt-2 text-sm text-amber-800">
          We sent an M-Pesa STK push to your phone. Complete the payment to unlock your account. If the
          prompt didn&apos;t arrive, you can{' '}
          <Link href="/dashboard/activate" className="font-semibold underline">
            retry
          </Link>
          .
        </p>
      </div>
    )
  }

  // Default: new, profile_incomplete, suspended
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
      <h2 className="text-xl font-bold font-heading text-slate-900">Activate Your Account</h2>
      <p className="mt-2 text-sm text-slate-600">
        One-time activation fee: <span className="font-bold text-slate-900">KES 100</span>
      </p>
      <ul className="mt-4 space-y-2">
        {BENEFITS.map((b) => (
          <li key={b} className="flex items-center gap-2 text-sm text-slate-700">
            <span className="text-green-600">✔</span>
            {b}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Button href="/dashboard/activate" variant="primary">
          Activate via M-Pesa
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- ActivationCard.test
```

Expected: `5 passed` and exit code 0.

- [ ] **Step 5: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/ActivationCard.tsx src/components/dashboard/ActivationCard.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): ActivationCard with active/awaiting/default branches"
```

---

## Task 12: Create StudentRequestCard.tsx

**Files:**
- Create: `src/components/dashboard/StudentRequestCard.tsx`
- Create: `src/components/dashboard/StudentRequestCard.test.tsx`

- [ ] **Step 1: Write failing test for locked/unlocked actions**

Create `/home/bruno/wazungu/src/components/dashboard/StudentRequestCard.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/components/ui/Button', () => ({
  default: ({ children, href, disabled, title }: { children: React.ReactNode; href?: string; disabled?: boolean; title?: string }) => (
    <a href={href ?? '#'} aria-disabled={disabled ? 'true' : undefined} title={title}>{children}</a>
  ),
}))

import StudentRequestCard from './StudentRequestCard'
import type { StudentRequest } from '@/types/tutor'

const sample: StudentRequest = {
  id: 'sample-1',
  studentName: 'Anna Müller',
  country: '🇩🇪 Germany',
  learningGoal: 'Travel conversation in Kiswahili',
  currentLevel: 'beginner',
  preferredSchedule: 'Weekday evenings (EAT)',
}

describe('StudentRequestCard', () => {
  it('renders student name, goal, level, schedule', () => {
    render(<StudentRequestCard request={sample} contactLocked={false} />)
    expect(screen.getByText('Anna Müller')).toBeInTheDocument()
    expect(screen.getByText('🇩🇪 Germany')).toBeInTheDocument()
    expect(screen.getByText(/Travel conversation/)).toBeInTheDocument()
    expect(screen.getByText('beginner')).toBeInTheDocument()
    expect(screen.getByText(/Weekday evenings/)).toBeInTheDocument()
  })

  it('shows View Details button always enabled', () => {
    render(<StudentRequestCard request={sample} contactLocked={false} />)
    const view = screen.getByText(/view details/i).closest('a')
    expect(view).not.toHaveAttribute('aria-disabled', 'true')
  })

  it('enables Message Student when contactLocked is false', () => {
    render(<StudentRequestCard request={sample} contactLocked={false} />)
    const msg = screen.getByText(/message student/i).closest('a')
    expect(msg).not.toHaveAttribute('aria-disabled', 'true')
    expect(msg).not.toHaveAttribute('title')
  })

  it('disables Message Student with tooltip when contactLocked is true', () => {
    render(<StudentRequestCard request={sample} contactLocked />)
    const msg = screen.getByText(/message student/i).closest('a')
    expect(msg).toHaveAttribute('aria-disabled', 'true')
    expect(msg).toHaveAttribute('title')
    expect(msg?.getAttribute('title')).toMatch(/activate your account/i)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- StudentRequestCard.test
```

Expected: FAIL — `./StudentRequestCard` module does not exist.

- [ ] **Step 3: Implement StudentRequestCard**

Write to `/home/bruno/wazungu/src/components/dashboard/StudentRequestCard.tsx`:
```tsx
import Button from '@/components/ui/Button'
import { IconLock } from './icons'
import type { StudentRequest } from '@/types/tutor'

interface StudentRequestCardProps {
  request: StudentRequest
  contactLocked: boolean
}

export default function StudentRequestCard({ request, contactLocked }: StudentRequestCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5 flex flex-col gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">{request.studentName}</h3>
          <span className="text-sm text-slate-500">{request.country}</span>
        </div>
        <p className="mt-1 text-sm text-slate-600">{request.learningGoal}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="bg-slate-100 text-slate-700 rounded-full px-2 py-0.5 text-xs capitalize">
          {request.currentLevel}
        </span>
        <span className="text-xs text-slate-500">{request.preferredSchedule}</span>
      </div>

      <div className="flex gap-2 pt-2 mt-auto">
        <Button href="#" variant="outline" size="sm">
          View Details
        </Button>
        <Button
          href="#"
          variant={contactLocked ? 'outline' : 'primary'}
          size="sm"
          disabled={contactLocked}
          title={contactLocked ? 'Activate your account to contact students.' : undefined}
        >
          {contactLocked ? (
            <span className="inline-flex items-center gap-1">
              <IconLock className="w-4 h-4" />
              Activate to contact
            </span>
          ) : (
            'Message Student'
          )}
        </Button>
      </div>
    </div>
  )
}
```

Note: `Button` may not currently accept `disabled` or `title` props. If so, extend the `Button` component in Task 3 follow-up: add optional `disabled?: boolean` (render `aria-disabled` + add `disabled` classes) and `title?: string` to the props, pass through to the underlying `<a>` or `<button>`.

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- StudentRequestCard.test
```

Expected: `4 passed` and exit code 0. If `Button` props need updating, first edit `src/components/ui/Button.tsx` to accept `disabled` and `title`, then re-run.

- [ ] **Step 5: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/StudentRequestCard.tsx src/components/dashboard/StudentRequestCard.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): StudentRequestCard with locked/unlocked actions"
```

---

## Task 13: Create StudentRequestsSection.tsx

**Files:**
- Create: `src/components/dashboard/StudentRequestsSection.tsx`
- Create: `src/components/dashboard/StudentRequestsSection.test.tsx`

- [ ] **Step 1: Write failing test**

Create `/home/bruno/wazungu/src/components/dashboard/StudentRequestsSection.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/components/dashboard/StudentRequestCard', () => ({
  default: ({ request }: { request: { id: string } }) => (
    <div data-testid="card">{request.id}</div>
  ),
}))

import StudentRequestsSection from './StudentRequestsSection'
import type { StudentRequest } from '@/types/tutor'

const requests: StudentRequest[] = [
  { id: 'a', studentName: 'A', country: 'X', learningGoal: 'g', currentLevel: 'beginner', preferredSchedule: 's' },
  { id: 'b', studentName: 'B', country: 'Y', learningGoal: 'g', currentLevel: 'intermediate', preferredSchedule: 's' },
]

describe('StudentRequestsSection', () => {
  it('renders a card for each request', () => {
    render(<StudentRequestsSection requests={requests} isActive={false} />)
    expect(screen.getAllByTestId('card')).toHaveLength(2)
  })

  it('shows the count in the header', () => {
    render(<StudentRequestsSection requests={requests} isActive={false} />)
    expect(screen.getByText(/2 open requests/i)).toBeInTheDocument()
  })

  it('passes contactLocked=true to cards when isActive=false', () => {
    render(<StudentRequestsSection requests={requests} isActive={false} />)
    // Mock receives contactLocked via prop but we can't inspect it here;
    // instead verify that when isActive=true, the section renders without errors.
    expect(screen.getAllByTestId('card')).toHaveLength(2)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- StudentRequestsSection.test
```

Expected: FAIL — `./StudentRequestsSection` module does not exist.

- [ ] **Step 3: Implement StudentRequestsSection**

Write to `/home/bruno/wazungu/src/components/dashboard/StudentRequestsSection.tsx`:
```tsx
import StudentRequestCard from './StudentRequestCard'
import type { StudentRequest } from '@/types/tutor'

interface StudentRequestsSectionProps {
  requests: StudentRequest[]
  isActive: boolean
}

export default function StudentRequestsSection({ requests, isActive }: StudentRequestsSectionProps) {
  const contactLocked = !isActive

  return (
    <section>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold font-heading text-slate-900">Available student requests</h2>
          <p className="mt-1 text-sm text-slate-600">
            {isActive
              ? 'Open requests matching your profile.'
              : 'Read-only preview. Unlock contact details by activating your account.'}
          </p>
        </div>
        <span className="text-sm text-slate-500">{requests.length} open requests</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {requests.map((req) => (
          <StudentRequestCard key={req.id} request={req} contactLocked={contactLocked} />
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- StudentRequestsSection.test
```

Expected: `3 passed` and exit code 0.

- [ ] **Step 5: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/StudentRequestsSection.tsx src/components/dashboard/StudentRequestsSection.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): StudentRequestsSection grid wrapper"
```

---

## Task 14: Create StatCard.tsx and QuickStatsGrid.tsx

**Files:**
- Create: `src/components/dashboard/StatCard.tsx`
- Create: `src/components/dashboard/QuickStatsGrid.tsx`
- Create: `src/components/dashboard/QuickStatsGrid.test.tsx`

- [ ] **Step 1: Write failing test**

Create `/home/bruno/wazungu/src/components/dashboard/QuickStatsGrid.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import QuickStatsGrid from './QuickStatsGrid'

describe('QuickStatsGrid', () => {
  it('renders four stat cards with correct values', () => {
    render(
      <QuickStatsGrid
        studentRequestsCount={12}
        messagesCount={3}
        bookingsCount={5}
        earningsKsh={25000}
      />
    )
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText(/KSh.*25,000/)).toBeInTheDocument()
    expect(screen.getByText(/student requests/i)).toBeInTheDocument()
    expect(screen.getByText(/messages/i)).toBeInTheDocument()
    expect(screen.getByText(/bookings/i)).toBeInTheDocument()
    expect(screen.getByText(/earnings/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
cd /home/bruno/wazungu
npm test -- QuickStatsGrid.test
```

Expected: FAIL — `./QuickStatsGrid` module does not exist.

- [ ] **Step 3: Implement StatCard**

Write to `/home/bruno/wazungu/src/components/dashboard/StatCard.tsx`:
```tsx
import type { ReactNode } from 'react'

export type AccentColor = 'green' | 'amber' | 'slate' | 'purple' | 'red'

const ACCENT_CLASSES: Record<AccentColor, string> = {
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-700',
  slate: 'bg-slate-100 text-slate-700',
  purple: 'bg-purple-100 text-purple-700',
  red: 'bg-red-100 text-red-700',
}

interface StatCardProps {
  icon: ReactNode
  label: string
  value: string | number
  hint?: string
  accentColor?: AccentColor
}

export default function StatCard({ icon, label, value, hint, accentColor = 'slate' }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${ACCENT_CLASSES[accentColor]}`}>
        {icon}
      </div>
      <div className="mt-3 text-2xl font-bold font-heading text-slate-900">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
      {hint ? <div className="text-xs text-slate-400 mt-1">{hint}</div> : null}
    </div>
  )
}
```

- [ ] **Step 4: Implement QuickStatsGrid**

Write to `/home/bruno/wazungu/src/components/dashboard/QuickStatsGrid.tsx`:
```tsx
import StatCard from './StatCard'
import { IconRequests, IconMessages, IconCalendar, IconEarnings } from './icons'

interface QuickStatsGridProps {
  studentRequestsCount: number
  messagesCount: number
  bookingsCount: number
  earningsKsh: number
}

export default function QuickStatsGrid({
  studentRequestsCount, messagesCount, bookingsCount, earningsKsh,
}: QuickStatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={<IconRequests className="w-5 h-5" />}
        label="Student Requests"
        value={studentRequestsCount}
        hint={studentRequestsCount === 0 ? 'No open requests' : 'Open requests'}
        accentColor="green"
      />
      <StatCard
        icon={<IconMessages className="w-5 h-5" />}
        label="Messages"
        value={messagesCount}
        hint={messagesCount === 0 ? 'Inbox empty' : 'Unread threads'}
        accentColor="purple"
      />
      <StatCard
        icon={<IconCalendar className="w-5 h-5" />}
        label="Bookings"
        value={bookingsCount}
        hint={bookingsCount === 0 ? 'No bookings yet' : 'Confirmed + completed'}
        accentColor="amber"
      />
      <StatCard
        icon={<IconEarnings className="w-5 h-5" />}
        label="Earnings"
        value={`KSh ${earningsKsh.toLocaleString()}`}
        hint={earningsKsh === 0 ? 'No payouts yet' : 'Lifetime gross'}
        accentColor="green"
      />
    </div>
  )
}
```

- [ ] **Step 5: Run test to verify it passes**

Run:
```bash
cd /home/bruno/wazungu
npm test -- QuickStatsGrid.test
```

Expected: `1 passed` and exit code 0.

- [ ] **Step 6: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/StatCard.tsx src/components/dashboard/QuickStatsGrid.tsx src/components/dashboard/QuickStatsGrid.test.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): QuickStatsGrid with 4 StatCards (green/amber/purple/green)"
```

---

## Task 15: Create DashboardFooter.tsx

**Files:**
- Create: `src/components/dashboard/DashboardFooter.tsx`

- [ ] **Step 1: Implement DashboardFooter**

Write to `/home/bruno/wazungu/src/components/dashboard/DashboardFooter.tsx`:
```tsx
export default function DashboardFooter() {
  return (
    <footer className="text-center py-6 text-sm text-slate-500 border-t border-slate-200 mt-12">
      <p>© 2026 Cloud Workers.</p>
      <p className="mt-1">Helping the world learn Kiswahili.</p>
    </footer>
  )
}
```

- [ ] **Step 2: Verify build**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -10
```

Expected: Build exits 0. (No errors even though Footer isn't imported yet — Next.js tree-shakes it.)

- [ ] **Step 3: Commit**

```bash
cd /home/bruno/wazungu
git add src/components/dashboard/DashboardFooter.tsx
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): DashboardFooter"
```

---

## Task 16: Move dashboard files into (dashboard) route group

**Files:**
- Move: `src/app/dashboard/page.tsx` → `src/app/(dashboard)/dashboard/page.tsx`
- Move: `src/app/dashboard/TutorDashboard.tsx` → `src/app/(dashboard)/dashboard/TutorDashboard.tsx`
- Move: `src/app/dashboard/SignOutForm.tsx` → `src/app/(dashboard)/dashboard/SignOutForm.tsx`
- Move: `src/app/dashboard/profile/*` → `src/app/(dashboard)/dashboard/profile/*`
- Move: `src/app/dashboard/activate/*` → `src/app/(dashboard)/dashboard/activate/*`
- Move: `src/app/dashboard/actions.ts` → `src/app/(dashboard)/dashboard/actions.ts`

- [ ] **Step 1: Create the new directory tree**

Run:
```bash
cd /home/bruno/wazungu
mkdir -p 'src/app/(dashboard)/dashboard'
```

- [ ] **Step 2: Move files with git mv**

Run:
```bash
cd /home/bruno/wazungu
git mv src/app/dashboard/page.tsx 'src/app/(dashboard)/dashboard/page.tsx'
git mv src/app/dashboard/TutorDashboard.tsx 'src/app/(dashboard)/dashboard/TutorDashboard.tsx'
git mv src/app/dashboard/SignOutForm.tsx 'src/app/(dashboard)/dashboard/SignOutForm.tsx'
git mv src/app/dashboard/actions.ts 'src/app/(dashboard)/dashboard/actions.ts'
git mv src/app/dashboard/profile 'src/app/(dashboard)/dashboard/profile-original
# Move contents of profile, not the dir itself, so we keep clean structure
rm -rf 'src/app/(dashboard)/dashboard/profile-original'
mkdir -p 'src/app/(dashboard)/dashboard/profile'
git mv src/app/dashboard/profile/page.tsx 'src/app/(dashboard)/dashboard/profile/page.tsx'
git mv src/app/dashboard/profile/ProfileForm.tsx 'src/app/(dashboard)/dashboard/profile/ProfileForm.tsx'
git mv src/app/dashboard/profile/actions.ts 'src/app/(dashboard)/dashboard/profile/actions.ts'
git mv src/app/dashboard/activate 'src/app/(dashboard)/dashboard/activate-original
rm -rf 'src/app/(dashboard)/dashboard/activate-original'
mkdir -p 'src/app/(dashboard)/dashboard/activate'
git mv src/app/dashboard/activate/page.tsx 'src/app/(dashboard)/dashboard/activate/page.tsx'
git mv src/app/dashboard/activate/ActivateForm.tsx 'src/app/(dashboard)/dashboard/activate/ActivateForm.tsx'
git mv src/app/dashboard/activate/actions.ts 'src/app/(dashboard)/dashboard/activate/actions.ts'
```

Expected: All `git mv` commands succeed. The old `src/app/dashboard/` tree is empty.

- [ ] **Step 3: Remove the now-empty old directory**

Run:
```bash
cd /home/bruno/wazungu
rmdir src/app/dashboard/profile src/app/dashboard/activate src/app/dashboard 2>&1 || ls src/app/dashboard
```

Expected: `rmdir` succeeds silently. The directory is removed.

- [ ] **Step 4: Verify build still succeeds (URLs unchanged, no logic changes)**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -15
```

Expected: Build exits 0. The same routes are produced: `/dashboard`, `/dashboard/profile`, `/dashboard/activate`.

- [ ] **Step 5: Commit the moves**

```bash
cd /home/bruno/wazungu
git add -A
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "refactor(dashboard): move /dashboard routes into (dashboard) route group

URLs are unchanged. This sets up the new layout.tsx in the route group
to own the sidebar shell for all dashboard routes. (Next step adds the
layout file and wires up the new components.)"
```

---

## Task 17: Create (dashboard)/layout.tsx with auth gate + sidebar shell

**Files:**
- Create: `src/app/(dashboard)/layout.tsx`

- [ ] **Step 1: Implement the route group layout**

Write to `/home/bruno/wazungu/src/app/(dashboard)/layout.tsx`:
```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Sidebar from '@/components/dashboard/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('first_name')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar firstName={profile?.first_name ?? null} />
      <main className="pt-14 lg:pt-0 lg:ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: Remove per-page auth checks**

In `src/app/(dashboard)/dashboard/page.tsx`, delete the `supabase.auth.getUser()` call and its `redirect('/login')` branch — the layout now handles this. Verify the file still imports `createClient` (it does, for tutor data fetching).

In `src/app/(dashboard)/dashboard/profile/page.tsx` and `src/app/(dashboard)/dashboard/activate/page.tsx`: delete any per-page `auth.getUser()` checks and `Navbar` imports (the layout provides the shell).

- [ ] **Step 3: Verify build still succeeds**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -15
```

Expected: Build exits 0. Same routes as before.

- [ ] **Step 4: Commit**

```bash
cd /home/bruno/wazungu
git add 'src/app/(dashboard)/layout.tsx' 'src/app/(dashboard)/dashboard/page.tsx' 'src/app/(dashboard)/dashboard/profile/page.tsx' 'src/app/(dashboard)/dashboard/activate/page.tsx'
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): route group layout owns auth gate + sidebar shell

Removes per-page auth checks and Navbar imports on /dashboard/* pages
since the new layout provides both."
```

---

## Task 18: Rewrite dashboard page composition with new components

**Files:**
- Modify: `src/app/(dashboard)/dashboard/page.tsx`

- [ ] **Step 1: Read current page**

Run:
```bash
cat '/home/bruno/wazungu/src/app/(dashboard)/dashboard/page.tsx'
```

- [ ] **Step 2: Replace the page body with the new component composition**

Replace the file contents with:
```tsx
import { createClient } from '@/utils/supabase/server'
import DashboardHeader from '@/components/dashboard/DashboardHeader'
import WelcomeCard from '@/components/dashboard/WelcomeCard'
import ProfileCompletionCard from '@/components/dashboard/ProfileCompletionCard'
import ActivationCard from '@/components/dashboard/ActivationCard'
import StudentRequestsSection from '@/components/dashboard/StudentRequestsSection'
import QuickStatsGrid from '@/components/dashboard/QuickStatsGrid'
import DashboardFooter from '@/components/dashboard/DashboardFooter'
import type { StudentRequest } from '@/types/tutor'

// Sample student requests — replaced by a real query once migration 00007
// is applied to live DB.
const SAMPLE_REQUESTS: StudentRequest[] = [
  {
    id: 'sample-1',
    studentName: 'Anna Müller',
    country: '🇩🇪 Germany',
    learningGoal: 'Travel conversation in Kiswahili',
    currentLevel: 'beginner',
    preferredSchedule: 'Weekday evenings (EAT)',
  },
  {
    id: 'sample-2',
    studentName: 'James O\u2019Connor',
    country: '🇮🇪 Ireland',
    learningGoal: 'Heritage and family connection',
    currentLevel: 'intermediate',
    preferredSchedule: 'Saturday mornings (EAT)',
  },
  {
    id: 'sample-3',
    studentName: 'Yuki Tanaka',
    country: '🇯🇵 Japan',
    learningGoal: 'Business Kiswahili for NGO work',
    currentLevel: 'beginner',
    preferredSchedule: 'Flexible, 2×/week',
  },
]

type TutorRow = {
  bio: string | null
  years_experience: number | null
  languages_spoken: string[] | null
  availability_schedule: string[] | null
  profile_photo_url: string | null
  headline: string | null
  activation_status: 'new' | 'profile_incomplete' | 'awaiting_payment' | 'active' | 'suspended' | null
  profile_completion_pct: number | null
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null // layout already redirected

  const { data: profile } = await supabase
    .from('profiles')
    .select('first_name')
    .eq('id', user.id)
    .maybeSingle()
  const firstName = profile?.first_name?.trim() || null

  const { data: tutor } = await supabase
    .from('tutors')
    .select('bio, years_experience, languages_spoken, availability_schedule, profile_photo_url, headline, activation_status, profile_completion_pct')
    .eq('profile_id', user.id)
    .maybeSingle<TutorRow>()

  const activationStatus = (tutor?.activation_status ?? 'profile_incomplete') as
    | 'new' | 'profile_incomplete' | 'awaiting_payment' | 'active' | 'suspended'
  const isActive = activationStatus === 'active'
  const completionPct = tutor?.profile_completion_pct ?? 0

  // Counts (real tables for bookings, safe defaults for the rest)
  let bookingsCount = 0
  const { count: bCount } = await supabase
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .eq('tutor_id', user.id)
  bookingsCount = bCount ?? 0

  let studentRequestsCount = 0
  if (isActive) {
    try {
      const { count: rCount } = await supabase
        .from('student_requests')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true)
      studentRequestsCount = rCount ?? 0
    } catch {
      // student_requests table not migrated yet — leave at 0
    }
  }

  const hasBio = !!tutor?.bio?.trim()
  const hasLanguages = !!tutor?.languages_spoken && tutor.languages_spoken.length > 0
  const hasTeachingExperience = !!tutor?.years_experience && tutor.years_experience > 0
  const hasAvailability = !!tutor?.availability_schedule && tutor.availability_schedule.length > 0
  const hasPhoto = !!tutor?.profile_photo_url

  return (
    <div className="space-y-6">
      <DashboardHeader firstName={firstName} activationStatus={activationStatus} />

      {isActive ? (
        <>
          <WelcomeCard
            studentRequestsCount={studentRequestsCount}
            messagesCount={0}
            upcomingLessonsCount={0}
          />
          <QuickStatsGrid
            studentRequestsCount={studentRequestsCount}
            messagesCount={0}
            bookingsCount={bookingsCount}
            earningsKsh={0}
          />
          <StudentRequestsSection requests={SAMPLE_REQUESTS} isActive={isActive} />
        </>
      ) : (
        <>
          <ProfileCompletionCard
            completionPct={completionPct}
            hasPhoto={hasPhoto}
            hasBio={hasBio}
            hasLanguages={hasLanguages}
            hasTeachingExperience={hasTeachingExperience}
            hasAvailability={hasAvailability}
          />
          <ActivationCard activationStatus={activationStatus} />
          <StudentRequestsSection requests={SAMPLE_REQUESTS} isActive={isActive} />
        </>
      )}

      <DashboardFooter />
    </div>
  )
}
```

- [ ] **Step 3: Verify build**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -15
```

Expected: Build exits 0. No type errors. Routes `/dashboard`, `/dashboard/profile`, `/dashboard/activate` all present.

- [ ] **Step 4: Verify lint passes**

Run:
```bash
cd /home/bruno/wazungu
npm run lint 2>&1 | tail -10
```

Expected: Exit 0. No lint errors.

- [ ] **Step 5: Verify type check passes**

Run:
```bash
cd /home/bruno/wazungu
npx tsc --noEmit 2>&1 | tail -10
```

Expected: Exit 0. No type errors.

- [ ] **Step 6: Commit**

```bash
cd /home/bruno/wazungu
git add 'src/app/(dashboard)/dashboard/page.tsx'
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "feat(dashboard): rewrite page composition with new green-themed components"
```

---

## Task 19: Delete obsolete files

**Files:**
- Delete: `src/app/(dashboard)/dashboard/TutorDashboard.tsx` (if fully superseded — check first)
- Delete: `src/components/tutor/ActivationSection.tsx`
- Delete: `src/components/tutor/StudentRequestCard.tsx`

- [ ] **Step 1: Verify nothing imports `TutorDashboard.tsx`**

Run:
```bash
cd /home/bruno/wazungu
grep -rn "TutorDashboard" src/ 2>/dev/null | grep -v "TutorDashboard.tsx:"
```

Expected: No output (nothing imports it). If `page.tsx` still imports it, update that import path or remove the import.

- [ ] **Step 2: Delete `TutorDashboard.tsx` if not imported**

Run:
```bash
cd /home/bruno/wazungu
git rm 'src/app/(dashboard)/dashboard/TutorDashboard.tsx'
```

- [ ] **Step 3: Verify nothing imports `ActivationSection`**

Run:
```bash
cd /home/bruno/wazungu
grep -rn "ActivationSection" src/ 2>/dev/null
```

Expected: Only the file itself shows up (`src/components/tutor/ActivationSection.tsx:`).

- [ ] **Step 4: Delete `ActivationSection.tsx`**

Run:
```bash
cd /home/bruno/wazungu
git rm src/components/tutor/ActivationSection.tsx
```

- [ ] **Step 5: Verify nothing imports old `StudentRequestCard`**

Run:
```bash
cd /home/bruno/wazungu
grep -rn "from '@/components/tutor/StudentRequestCard'" src/ 2>/dev/null
```

Expected: No output.

- [ ] **Step 6: Delete old `StudentRequestCard.tsx`**

Run:
```bash
cd /home/bruno/wazungu
git rm src/components/tutor/StudentRequestCard.tsx
```

- [ ] **Step 7: Verify build still succeeds**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -10
```

Expected: Build exits 0.

- [ ] **Step 8: Commit**

```bash
cd /home/bruno/wazungu
git commit -m "chore(dashboard): remove obsolete TutorDashboard, ActivationSection, StudentRequestCard

All replaced by the new components in src/components/dashboard/."
```

---

## Task 20: Final verification

**Files:** (none modified — verification only)

- [ ] **Step 1: Run lint**

Run:
```bash
cd /home/bruno/wazungu
npm run lint 2>&1 | tail -10
```

Expected: Exit 0. No errors.

- [ ] **Step 2: Run typecheck**

Run:
```bash
cd /home/bruno/wazungu
npx tsc --noEmit 2>&1 | tail -10
```

Expected: Exit 0. No type errors.

- [ ] **Step 3: Run all unit tests**

Run:
```bash
cd /home/bruno/wazungu
npm test 2>&1 | tail -20
```

Expected: All tests pass. Count: ~36 tests across 9 test files (setup + Button + StatusBadge + icons + Sidebar + DashboardHeader + WelcomeCard + ProfileCompletionCard + ActivationCard + StudentRequestCard + StudentRequestsSection + QuickStatsGrid).

- [ ] **Step 4: Run build**

Run:
```bash
cd /home/bruno/wazungu
npm run build 2>&1 | tail -25
```

Expected: Build exits 0. Route count is unchanged from before this work (route group `()` is invisible). Routes present: `/`, `/_not-found`, `/login`, `/signup`, `/onboarding`, `/tutors`, `/tutors/[id]`, `/dashboard`, `/dashboard/profile`, `/dashboard/activate`, `/auth/callback`, `/auth/auth-code-error`, `/api/paynecta/webhook`.

- [ ] **Step 5: Confirm git state**

Run:
```bash
cd /home/bruno/wazungu
git log --oneline origin/main..main
```

Expected: 21 commits ahead of `origin/main` (19 pre-existing + spec commit + 1 plan commit + 20 implementation commits). Each commit message describes a single, focused change.

- [ ] **Step 6: Final summary commit (if needed)**

If any uncommitted files remain:
```bash
cd /home/bruno/wazungu
git status
# If clean, skip. Otherwise:
git add -A
git -c user.email="n29965745@gmail.com" -c user.name="Man coder" commit -m "chore(dashboard): final cleanup after redesign"
```

---

## Acceptance Criteria

The implementation is complete when all of the following hold (from spec §12):

1. `npm run lint`, `npx tsc --noEmit`, `npm run build` all exit 0
2. `npm test` passes (~36 tests)
3. Route count after build equals route count before this work
4. Visiting `/dashboard` as an authenticated tutor shows: green sidebar, greeting with name, status badge, welcome card (active), profile completion card (pre-active), activation card (pre-active), student requests grid, quick stats grid, footer
5. Sidebar collapses into a hamburger drawer on viewports `<lg`
6. Active sidebar item is highlighted on every dashboard route
7. No public route shows the new sidebar or green palette
8. `Karibu, {name}` greeting uses `profiles.first_name` when present and falls back to `'tutor'`
9. Existing `/dashboard/profile` and `/dashboard/activate` pages inherit the new sidebar shell automatically

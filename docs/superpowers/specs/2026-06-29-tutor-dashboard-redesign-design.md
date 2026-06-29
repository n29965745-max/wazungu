# Tutor Dashboard Redesign — Design Spec

**Date:** 2026-06-29
**Status:** Approved (brainstorming complete)
**Owner:** Bruno
**Scope:** Dashboard routes only (`/dashboard/*`). Public routes untouched.

---

## 1. Context

The Cloud Workers tutor dashboard (`/dashboard`) currently renders a purple-themed tile grid built on a top Navbar. The user wants:

1. A modern sidebar layout (Preply / Fiverr style) instead of the top Navbar on dashboard routes
2. A green and white color theme on the dashboard (separate from the purple Cloud Workers brand used on public pages)
3. A specific component set: welcome card, profile completion card with checklist, activation card with KES 100 STK push, student requests, quick stats grid, footer
4. A Kiswahili greeting: "Karibu, {firstName} 👋"
5. Responsive behavior with a hamburger menu on mobile

This spec captures the design decisions made during brainstorming on 2026-06-29 and is the contract for implementation.

---

## 2. Decisions (from brainstorming)

| Question | Decision |
|---|---|
| Color scope | **Dashboard only.** Green palette on dashboard routes; purple stays on public pages. |
| Brand name | **Keep "Cloud Workers".** Dashboard footer says `© 2026 Cloud Workers`. No metadata changes. |
| Sidebar layout | **Replace top Navbar with sidebar on `/dashboard/*` routes.** Preply/Fiverr style. Public routes still use top Navbar. |
| Nav items shown | **Only items with working routes:** Dashboard, My Profile, Logout. (Spec listed 9 items; user chose to defer unimplemented items.) |
| Implementation approach | **Approach A — Route group + extended Tailwind palette.** Use `src/app/(dashboard)/` group. |

---

## 3. Goals & Non-Goals

### Goals

- Replace the existing purple tile-grid dashboard with a green-themed sidebar layout
- Sidebar visible on every dashboard route (`/dashboard`, `/dashboard/profile`, `/dashboard/activate`)
- Sidebar collapses into a slide-in drawer on viewports < `lg` (1024px), controlled by a hamburger button
- All components match the user's specification: WelcomeCard, ProfileCompletionCard with checklist, ActivationCard with KES 100 CTA, StudentRequestsSection, QuickStatsGrid, DashboardFooter
- Greeting always reads `Karibu, {firstName ?? 'tutor'} 👋` and matches the existing TutorDashboard greeting behavior
- Public routes (`/`, `/tutors`, `/login`, `/signup`, `/onboarding`) remain visually unchanged

### Non-Goals

- No implementation of Messages, Bookings, Earnings, Notifications, or Settings pages (sidebar items deferred per decision above)
- No rebrand of the public site (Cloud Workers purple stays)
- No changes to authentication flow, activation payment, or DB schema
- No new dependencies (uses existing `next`, `react`, `tailwindcss` stack)

---

## 4. Color Palette

Add to `src/app/globals.css` `@theme inline` block (alongside existing `--color-purple-*` tokens, do not remove purple):

```css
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

### Usage map

| Element | Classes |
|---|---|
| Page background | `bg-slate-50` |
| Card surface | `bg-white rounded-2xl shadow-sm border border-slate-200/60` |
| Card hover | `hover:shadow-md hover:-translate-y-0.5 transition-all duration-200` |
| Primary button | `bg-green-600 hover:bg-green-700 text-white rounded-xl px-5 py-2.5 font-semibold` |
| Sidebar active item | `bg-green-50 text-green-700 border-l-4 border-green-600 font-semibold` |
| Sidebar inactive | `text-slate-700 hover:bg-slate-50 hover:text-slate-900` |
| Status badge — Active | `bg-green-100 text-green-800 ring-1 ring-green-200` |
| Status badge — Awaiting Payment | `bg-amber-100 text-amber-800 ring-1 ring-amber-200` |
| Status badge — Profile Incomplete | `bg-yellow-100 text-yellow-800 ring-1 ring-yellow-200` |
| Status badge — Suspended | `bg-red-100 text-red-800 ring-1 ring-red-200` |
| Progress bar fill | `bg-gradient-to-r from-green-500 to-green-600` |
| Progress bar track | `bg-slate-200` |
| Headings | `text-slate-900 font-heading` |
| Body text | `text-slate-600` |
| Welcome card accent strip | `border-l-4 border-green-500 bg-gradient-to-r from-green-50 to-white` |

---

## 5. Architecture

### 5.1 Route group

Move dashboard routes into a Next.js route group:

```
src/app/(dashboard)/layout.tsx                # auth gate + sidebar shell
src/app/(dashboard)/dashboard/page.tsx        # /dashboard (was src/app/dashboard/page.tsx)
src/app/(dashboard)/dashboard/TutorDashboard.tsx
src/app/(dashboard)/dashboard/profile/page.tsx
src/app/(dashboard)/dashboard/profile/ProfileForm.tsx
src/app/(dashboard)/dashboard/profile/actions.ts
src/app/(dashboard)/dashboard/activate/page.tsx
src/app/(dashboard)/dashboard/activate/ActivateForm.tsx
src/app/(dashboard)/dashboard/activate/actions.ts
src/app/(dashboard)/dashboard/actions.ts
src/app/(dashboard)/dashboard/SignOutForm.tsx
```

The `()` keeps URLs unchanged (`/dashboard`, `/dashboard/profile`, `/dashboard/activate`). Public routes stay at `src/app/{login,signup,onboarding,tutors,page.tsx}` and continue to use `<Navbar />` directly.

### 5.2 Auth gate

`src/app/(dashboard)/layout.tsx` (server component) does the auth check once:

```ts
const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) redirect('/login')

const { data: profile } = await supabase
  .from('profiles')
  .select('first_name')
  .eq('id', user.id)
  .maybeSingle()

return (
  <SidebarShell firstName={profile?.first_name}>
    {children}
  </SidebarShell>
)
```

Per-page auth checks (currently in `dashboard/page.tsx`) are removed since the layout handles them.

### 5.3 Layout shell

`src/app/(dashboard)/layout.tsx` is a server component that does the following after the auth gate passes:

- On `lg+` viewports: returns a flex row — `<Sidebar />` in a fixed left column (`w-64`) on the left, children wrapped in `<main className="lg:ml-64">` on the right
- On `<lg` viewports: returns a stacked layout — a top bar with the hamburger button (rendered by the client `Sidebar` component, which owns the toggle state), then children below, with the sidebar as a slide-in overlay drawer when toggled open
- Always renders `<DashboardFooter />` at the bottom of main content (inside the `<main>`)

There is no separate `SidebarShell` component file — the shell logic lives directly in `layout.tsx`. The mobile drawer toggle state lives in `src/components/dashboard/Sidebar.tsx` (client component) which renders both the hamburger button (on mobile only) and the drawer panel itself.

---

## 6. Components

All dashboard components live in `src/components/dashboard/`.

### 6.1 `Sidebar.tsx` (client component)

**Props:** `{ firstName: string | null }`

**Items:**

1. 🏠 **Dashboard** → `/dashboard` (active on exact match)
2. 👤 **My Profile** → `/dashboard/profile` (active on prefix match)
3. 🚪 **Logout** → renders `<SignOutForm />` inline

**Behavior:**

- Uses `usePathname()` from `next/navigation` to compute the active item
- On `lg+` viewports: always visible, fixed left column, `w-64`, full viewport height, `bg-white border-r border-slate-200`
- On `<lg` viewports: hidden by default. Hamburger button in mobile header toggles a state variable. When open, the sidebar becomes a fixed drawer with `transform translate-x-0` over a `bg-slate-900/50 backdrop-blur-sm` backdrop
- Body scroll lock: when drawer is open, an effect sets `document.body.style.overflow = 'hidden'`; restores on close or unmount
- Close handlers: ✕ button in drawer header, backdrop click, Escape key
- Slide animation: `transition-transform duration-300 ease-in-out`
- Brand footer: "Cloud Workers" small grey text at bottom of sidebar

**Accessibility:**

- Hamburger button has `aria-label="Open menu"` / `"Close menu"` toggled by state
- Drawer has `role="dialog"` and `aria-modal="true"`
- Focus trap inside drawer when open (basic — first focusable element receives focus on open, Escape closes)

### 6.2 `DashboardHeader.tsx` (server)

**Props:** `{ firstName: string | null, activationStatus: TutorActivationStatus }`

**Renders:**

- Heading: `Karibu, {firstName ?? 'tutor'} 👋` — `text-3xl sm:text-4xl font-bold font-heading text-slate-900`
- Subtitle (dynamic based on `activationStatus`):
  - Active: `"Your profile is live. Students around the world can find and book lessons with you."`
  - Else: `"Complete your profile and activate your account to start teaching Kiswahili students."`
- Right side (sm+): `<StatusBadge status={activationStatus} />`
- On `<lg`: the hamburger button is rendered separately by the client `Sidebar` component (which owns the open/close state) at the top of the main content area; `DashboardHeader` does not include it

### 6.3 `WelcomeCard.tsx` (server)

**Props:** `{ studentRequestsCount: number, messagesCount: number, upcomingLessonsCount: number }`

**Renders:** Single large card with white background, `border-l-4 border-green-500` left accent, `bg-gradient-to-r from-green-50 to-white`.

Three inline stat blocks:

- 📚 `{studentRequestsCount}` student requests available
- 💬 `{messagesCount}` unread messages
- 📅 `{upcomingLessonsCount}` upcoming lesson

Footer hint: "Tap any stat below to jump in →" with chevron.

### 6.4 `ProfileCompletionCard.tsx` (server)

**Props:**
```ts
{
  completionPct: number
  hasPhoto: boolean
  hasBio: boolean
  hasLanguages: boolean
  hasTeachingExperience: boolean
  hasAvailability: boolean
}
```

**Renders:**

- Header: "Profile Completion" + `{completionPct}%`
- Existing `<ProgressBar value={completionPct} />` (unchanged, color mapped to green palette)
- Checklist of 5 items:
  - ✅ Profile Photo
  - ✅ Bio
  - ✅ Languages
  - ✅ Teaching Experience
  - ✅ Availability
- "Complete Profile" button → `/dashboard/profile` (variant="primary", green)

**Derived state:**

- `hasBio` = `bio != null && bio.trim().length > 0`
- `hasLanguages` = `languages_spoken != null && languages_spoken.length > 0`
- `hasTeachingExperience` = `years_experience != null && years_experience > 0`
- `hasAvailability` = `availability_schedule != null && availability_schedule.length > 0`
- `hasPhoto` = `profile_photo_url != null` (or fall back to checking `headline` set, since photo URL column may not yet exist — see §8)

### 6.5 `ActivationCard.tsx` (server)

**Props:** `{ activationStatus: TutorActivationStatus }`

**Three render branches:**

1. **active:** Green success card. "✅ Your account is active." + small "Manage billing" link (placeholder `#` for now, can wire to `/dashboard/settings` later).
2. **awaiting_payment:** Amber card. "Payment in progress" + retry link to `/dashboard/activate`.
3. **else (profile_incomplete / new / suspended):** Default card. "Activate Your Account" heading, "One-time activation fee: KES 100", 4-item benefits list (✔ Contact students, ✔ Receive bookings, ✔ Access messaging, ✔ Appear in tutor searches), "Activate via M-Pesa" button → `/dashboard/activate`.

Replaces the existing `ActivationSection` component. Existing `ActivationSection.tsx` is deleted.

### 6.6 `StudentRequestsSection.tsx` + `StudentRequestCard.tsx` (server)

**Section props:** `{ requests: StudentRequest[], isActive: boolean }`

**Card props:**
```ts
{
  request: StudentRequest
  contactLocked: boolean
}
```

**Card renders:**

- Header: student name (`font-semibold`) + country flag emoji
- Body: learning goal, level pill (`bg-slate-100 text-slate-700 rounded-full px-2 py-0.5 text-xs`), budget (from a new `budgetKsh?: number` field on the request — see §7)
- Actions:
  - "View Details" button (always enabled, currently a no-op `href="#"`)
  - "Message Student" button (disabled if `contactLocked`, shows 🔒 icon + "Activate your account to contact students." tooltip via `title` attribute)

**Section renders:** Grid `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4` of cards. Header has "Available student requests" + count.

**Sample data:** Reuses existing `SAMPLE_REQUESTS` array. Extends each entry with `budgetKsh` (e.g., `1500`, `2000`, `2500`).

### 6.7 `QuickStatsGrid.tsx` + `StatCard.tsx` (server)

**Grid props:**
```ts
{
  studentRequestsCount: number
  messagesCount: number
  bookingsCount: number
  earningsKsh: number
}
```

**Card props:** `{ icon: ReactNode, label: string, value: string | number, hint?: string, accentColor: 'green' | 'amber' | 'slate' | 'purple' }`

**Layout:** `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`

**Each card:**

- Top-left: 40×40 colored circle with icon (color from `accentColor` map: green → `bg-green-100 text-green-700`, etc.)
- Below: big value (`text-2xl font-bold font-heading text-slate-900`)
- Label (`text-sm text-slate-500`)
- Hint text (`text-xs text-slate-400 mt-1`)
- Hover: `hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`

### 6.8 `DashboardFooter.tsx` (server)

Renders:

```
<div className="text-center py-6 text-sm text-slate-500">
  © 2026 Cloud Workers.
  <br />
  Helping the world learn Kiswahili.
</div>
```

No props.

### 6.9 `icons.tsx` (server-pure)

Inline SVG icon components for use in Sidebar, StatCard, and WelcomeCard:

- `IconDashboard`, `IconProfile`, `IconLogout` (sidebar)
- `IconRequests`, `IconMessages`, `IconCalendar`, `IconEarnings` (stats / welcome)
- Plus close (✕), hamburger (☰), chevron (›) for sidebar mobile UI

Each is a typed `({ className }: { className?: string }) => JSX.Element` component.

---

## 7. Data Flow

### 7.1 `(dashboard)/layout.tsx` (server)

- Calls `supabase.auth.getUser()`
- Redirects to `/login` if no user
- Fetches `first_name` from `profiles` for greeting
- Passes `firstName` down via `<SidebarShell firstName={...}>`

### 7.2 `(dashboard)/dashboard/page.tsx` (server)

Keeps the existing data fetching logic with these changes:

- Removes the `Navbar` import and `pt-24` padding
- Removes its own `auth.getUser()` check (layout handles it)
- Removes `showWelcome`, `showBooked`, `saveWarning` toast banners — these were UI scaffolding; move them into `DashboardHeader` or remove if no longer needed (decision: **remove** — they were debug surfaces from the profile-save fix)
- Renders the new component tree:

```tsx
return (
  <div className="space-y-6">
    <DashboardHeader firstName={firstName} activationStatus={activationStatus} />
    <WelcomeCard
      studentRequestsCount={studentRequestsCount}
      messagesCount={messagesCount}
      upcomingLessonsCount={upcomingLessonsCount}  // new; defaults to 0
    />
    <ProfileCompletionCard
      completionPct={profileCompletionPct}
      hasPhoto={hasPhoto}
      hasBio={!!tutorData?.bio?.trim()}
      hasLanguages={hasLanguages}
      hasTeachingExperience={hasTeachingExperience}
      hasAvailability={hasAvailability}
    />
    <ActivationCard activationStatus={activationStatus} />
    <StudentRequestsSection requests={SAMPLE_REQUESTS} isActive={isActive} />
    <QuickStatsGrid
      studentRequestsCount={studentRequestsCount}
      messagesCount={messagesCount}
      bookingsCount={bookingsCount}
      earningsKsh={earningsKsh}
    />
    <DashboardFooter />
  </div>
)
```

- `upcomingLessonsCount` defaults to `0` (no `lessons` table exists yet)
- `hasPhoto` derivation: `profile_photo_url != null` if the column exists; fall back to `false` if migration 00005 not applied (consistent with current `tolerate missing migration columns` pattern)

### 7.3 `(dashboard)/dashboard/profile/page.tsx` and `/activate/page.tsx`

Logic unchanged. They inherit the sidebar shell via the route group layout. Profile form / activate form continue to use existing `<Navbar>` references? — **No.** Remove `Navbar` imports from these files too, since the layout already provides the shell.

---

## 8. Component Reuse

Existing components in `src/components/ui/` reused unchanged or with minor tweaks:

- `<Card>` — base white rounded card surface
- `<Button>` — add a `variant="primary"` that maps to green palette; keep `outline` and `ghost` variants
- `<StatusBadge>` — update internal color mapping to use new green/amber/yellow/red tokens
- `<ProgressBar>` — keep API, update fill color to `bg-gradient-to-r from-green-500 to-green-600`

Existing `src/components/tutor/ActivationSection.tsx` — **deleted** (replaced by `ActivationCard.tsx`)
Existing `src/components/tutor/StudentRequestCard.tsx` — **deleted** (replaced by new `StudentRequestCard.tsx` in `dashboard/`)

---

## 9. Verification

### 9.1 Static checks (must all exit 0)

```bash
cd /home/bruno/wazungu
npm run lint
npx tsc --noEmit
npm run build
```

Build output should show route count unchanged (route group `()` doesn't add a route) or +0. The deleted `/dashboard` page moves into `/dashboard` route group — same URL, no route count delta.

### 9.2 Manual smoke (deferred — no live DB in this session)

- Visit `/dashboard` → see green sidebar, "Karibu, {name}" greeting, all cards rendered
- Resize browser to < 1024px → sidebar hidden, hamburger button visible top-left
- Tap hamburger → drawer slides in, backdrop appears, body scroll locks
- Click backdrop / Escape / ✕ → drawer closes
- Navigate to `/dashboard/profile` → sidebar still visible, profile form below
- Active sidebar item correctly highlights "My Profile" on profile page, "Dashboard" on main page
- Status badge color matches `activationStatus` mapping (yellow / amber / green)

### 9.3 Failure modes (handled in code)

| Failure | Handling |
|---|---|
| Missing `first_name` | Fallback to `'tutor'` in greeting |
| `activation_status === null` | Treated as `'profile_incomplete'` (current behavior) |
| `student_requests` table missing (migration 00007 not applied) | Already wrapped in try/catch; count defaults to 0 |
| `profile_photo_url` column missing | `hasPhoto` falls back to `false`; checkbox shows ❌ |
| User not authenticated | Layout redirects to `/login` |
| Empty profile | Checklist shows 5 ❌, "Complete Profile" CTA prominent |
| Narrow viewport | Sidebar collapses into drawer; no horizontal scroll |

---

## 10. File Manifest

### New files (12)

```
src/app/(dashboard)/layout.tsx                                     # 1
src/components/dashboard/Sidebar.tsx                               # 2
src/components/dashboard/DashboardHeader.tsx                       # 3
src/components/dashboard/WelcomeCard.tsx                           # 4
src/components/dashboard/ProfileCompletionCard.tsx                 # 5
src/components/dashboard/ActivationCard.tsx                        # 6
src/components/dashboard/StudentRequestsSection.tsx                # 7
src/components/dashboard/StudentRequestCard.tsx                    # 8
src/components/dashboard/QuickStatsGrid.tsx                        # 9
src/components/dashboard/StatCard.tsx                              # 10
src/components/dashboard/DashboardFooter.tsx                       # 11
src/components/dashboard/icons.tsx                                 # 12
```

### Modified files (13)

```
src/app/globals.css                                                # add --color-green-* tokens
src/app/(dashboard)/dashboard/page.tsx                             # move from src/app/dashboard/ + rewrite composition
src/app/(dashboard)/dashboard/TutorDashboard.tsx                   # move from src/app/dashboard/ + refactor (delete if fully superseded by component split)
src/app/(dashboard)/dashboard/profile/page.tsx                     # move from src/app/dashboard/; remove Navbar import
src/app/(dashboard)/dashboard/profile/ProfileForm.tsx              # move (no changes)
src/app/(dashboard)/dashboard/profile/actions.ts                   # move (no changes)
src/app/(dashboard)/dashboard/activate/page.tsx                    # move from src/app/dashboard/; remove Navbar import
src/app/(dashboard)/dashboard/activate/ActivateForm.tsx            # move (no changes)
src/app/(dashboard)/dashboard/activate/actions.ts                  # move (no changes)
src/app/(dashboard)/dashboard/actions.ts                           # move (no changes)
src/app/(dashboard)/dashboard/SignOutForm.tsx                      # move (no changes)
src/components/ui/Button.tsx                                       # add variant="primary" (green)
src/components/ui/StatusBadge.tsx                                  # update internal color tokens to green/amber/yellow/red
src/components/ui/ProgressBar.tsx                                  # update fill color to green gradient
```

### Deleted files (5)

```
src/app/dashboard/page.tsx                                         # moved into (dashboard)/dashboard/page.tsx
src/app/dashboard/TutorDashboard.tsx                               # refactored into components/dashboard/* (delete if fully superseded)
src/app/dashboard/SignOutForm.tsx                                  # moved into (dashboard)/dashboard/SignOutForm.tsx
src/components/tutor/ActivationSection.tsx                         # replaced by components/dashboard/ActivationCard.tsx
src/components/tutor/StudentRequestCard.tsx                        # replaced by components/dashboard/StudentRequestCard.tsx
```

The original `src/app/dashboard/` directory tree is replaced by `src/app/(dashboard)/dashboard/` — same URLs, same files, just one nesting level deeper inside a route group.

---

## 11. Open Questions / Follow-ups

None at design time. Decisions deferred to follow-up work:

- Stub pages for Messages / Bookings / Earnings / Notifications / Settings (not in this scope)
- Real `lessons` table + `upcomingLessonsCount` query (not in this scope)
- Real `student_requests` table query (replaces `SAMPLE_REQUESTS` once migration 00007 is applied)
- Wire "Manage billing" link in active `ActivationCard`
- Wire "View Details" on `StudentRequestCard` to a future detail page

---

## 12. Acceptance Criteria

The implementation is complete when:

1. `npm run lint`, `npx tsc --noEmit`, `npm run build` all exit 0
2. Route count after build equals route count before (route group is invisible)
3. Visiting `/dashboard` as an authenticated tutor shows: green sidebar, greeting with name, status badge, welcome card, profile completion card, activation card (or active confirmation), student requests grid, quick stats grid, footer
4. Resizing browser below 1024px shows hamburger button; clicking it opens a slide-in drawer with the same 3 items
5. Active sidebar item is highlighted on every dashboard route
6. No public route (`/`, `/tutors`, `/login`, `/signup`, `/onboarding`) shows the new sidebar or green palette
7. `Karibu, {name}` greeting uses `profiles.first_name` when present and falls back to `'tutor'`
8. Existing `/dashboard/profile` and `/dashboard/activate` pages inherit the new sidebar shell automatically

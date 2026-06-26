'use client'

import { useTransition } from 'react'
import Button from '@/components/ui/Button'
import { signOut } from './actions'

export default function SignOutForm() {
  const [pending, startTransition] = useTransition()
  return (
    <form
      action={() => {
        startTransition(async () => {
          await signOut()
        })
      }}
    >
      <Button type="submit" variant="ghost" size="sm" loading={pending}>
        Sign out
      </Button>
    </form>
  )
}

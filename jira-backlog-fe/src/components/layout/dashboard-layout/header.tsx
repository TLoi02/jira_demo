import { useEffect, useState } from 'react'

import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import { UserSwitcher } from '@/features/users/user-switcher'
import { isAuthenticated } from '@/features/auth/auth'
import { Link } from '@tanstack/react-router'

export const Header = () => {
  const [authed, setAuthed] = useState(false)

  useEffect(() => {
    setAuthed(isAuthenticated())
  }, [])

  return (
    <header className="border-b bg-background/95 supports-backdrop-filter:bg-background/60 w-full">
      <div className="container mx-auto flex h-14 items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2">
          <Link to="/" className="font-semibold">
            Dashboard
          </Link>
        </div>
        <nav className="flex flex-1 items-center justify-end gap-3">
          {authed ? (
            <UserSwitcher />
          ) : (
            <Button asChild variant="default" size="sm">
              <Link to="/login">Log in</Link>
            </Button>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}

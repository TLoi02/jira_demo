'use client'

import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { ProjectSwitcher } from '@/features/projects/project-switcher'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { UserSwitcher } from '@/features/users/user-switcher'
import { ThemeToggle } from '@/components/theme/theme-toggle'

export function Header() {
  return (
    <header className="border-b bg-background/95 supports-backdrop-filter:bg-background/60">
      <div className="flex h-14 items-center justify-between gap-4 px-4">
        <div className="flex flex-1 items-center gap-3">
          <SidebarTrigger className="-ml-1" />
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden md:inline-flex"
          >
            <Link to="/">Jira Backlog Clone</Link>
          </Button>
          <ProjectSwitcher className="max-w-xs flex-1" />
        </div>
        <nav className="flex items-center gap-3">
          <UserSwitcher />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}

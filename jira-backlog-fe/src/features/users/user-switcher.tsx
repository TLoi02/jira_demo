import { useMemo, useState } from 'react'

import { useReadUsersApiV1UsersGet } from '@/api/users/users'
import type { User } from '@/api/jiraBacklogAPI.schemas'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { getCurrentUserId, setCurrentUserId } from '@/features/auth/auth'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type UserSwitcherProps = {
  onUserChange?: (user: User) => void
}

export function UserSwitcher({ onUserChange }: UserSwitcherProps) {
  const [currentUserId, setCurrentUserIdState] = useState<string | null>(() =>
    getCurrentUserId(),
  )

  const {
    data: users = [],
    isLoading,
    isFetching,
  } = useReadUsersApiV1UsersGet(
    { page: 1, size: 1000 },
    {
      query: {
        select: (data) => data.items,
      },
    },
  )

  const currentUser: User | null = useMemo(
    () =>
      currentUserId
        ? (users.find((u: User) => u.id === currentUserId) ?? null)
        : null,
    [currentUserId, users],
  )

  const otherUsers = useMemo(
    () => users.filter((user: User) => user.id !== currentUser?.id),
    [currentUser?.id, users],
  )

  const disabled = isLoading || isFetching || !currentUser

  const handleSwitch = (userId: string) => {
    if (userId === currentUserId) return
    const nextUser = users.find((u) => u.id === userId)
    if (!nextUser) return
    setCurrentUserId(userId)
    setCurrentUserIdState(userId)
    if (onUserChange) {
      onUserChange(nextUser)
    }
  }

  if (!currentUser) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2"
          disabled={disabled}
        >
          <span className="text-muted-foreground hidden text-sm sm:inline">
            {currentUser.name}
          </span>
          <Avatar className="h-8 w-8">
            <AvatarImage src={currentUser.avatarUrl ?? undefined} />
            <AvatarFallback className="text-xs">
              {currentUser.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Signed in as</DropdownMenuLabel>
        <DropdownMenuItem inset disabled>
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={currentUser.avatarUrl ?? undefined} />
              <AvatarFallback className="text-xs">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium">{currentUser.name}</span>
              {currentUser.email && (
                <span className="text-muted-foreground text-xs">
                  {currentUser.email}
                </span>
              )}
            </div>
          </div>
        </DropdownMenuItem>
        {otherUsers.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Switch account
            </DropdownMenuLabel>
            {otherUsers.map((user) => (
              <DropdownMenuItem
                key={user.id}
                inset
                onSelect={(event) => {
                  event.preventDefault()
                  if (!disabled) {
                    handleSwitch(user.id)
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={user.avatarUrl ?? undefined} />
                    <AvatarFallback className="text-xs">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="font-medium">{user.name}</span>
                    <span className="text-muted-foreground text-xs">
                      {user.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

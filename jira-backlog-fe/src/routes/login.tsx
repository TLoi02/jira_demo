import { createFileRoute, useNavigate } from '@tanstack/react-router'

import { useReadUsersApiV1UsersGet } from '@/api/users/users'
import { setCurrentUserId } from '@/features/auth/auth'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme/theme-toggle'

export const Route = createFileRoute('/login')({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate()
  const { data: usersData, isLoading } = useReadUsersApiV1UsersGet(
    { page: 1, size: 1000 },
    { query: { select: (data) => data.items } },
  )
  const users = usersData ?? []

  const handleLogin = (userId: string) => {
    setCurrentUserId(userId)
    navigate({ to: '/' })
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-end px-4 py-3">
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              Select a demo user account to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading users…</p>
            ) : users.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No users available.
              </p>
            ) : (
              <div className="grid gap-3">
                {users.map((user) => (
                  <Button
                    key={user.id}
                    variant="outline"
                    className="flex items-center justify-between h-16"
                    onClick={() => handleLogin(user.id)}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.avatarUrl ?? undefined} />
                        <AvatarFallback className="text-xs">
                          {user.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{user.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

import type { ChangeEvent } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { getReadProjectsApiV1ProjectsGetQueryOptions } from '@/api/projects/projects'
import {
  getReadTasksApiV1TasksGetQueryOptions,
  useReadTasksApiV1TasksGet,
} from '@/api/tasks/tasks'
import { getReadUsersApiV1UsersGetQueryOptions } from '@/api/users/users'
import type { TaskStatus } from '@/features/tasks/type'
import { getCurrentUserId, isAuthenticated } from '@/features/auth/auth'
import { CreateTaskDialog } from '@/features/tasks/components/create-task-dialog'
import { TaskSheet } from '@/features/tasks/components/task-sheet'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const statusSchema = z.enum(['BACKLOG', 'TO_DO', 'IN_PROGRESS', 'DONE'])

export const Route = createFileRoute('/project/$projectId/backlog/')({
  component: ProjectBacklogPage,
  validateSearch: z.object({
    taskId: z.string().optional(),
    assigneeId: z.string().optional(),
    status: statusSchema.optional(),
    q: z.string().optional(),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, context }) => {
    if (typeof window !== 'undefined' && !isAuthenticated()) {
      throw redirect({ to: '/login' })
    }

    const { projectId } = params

    const [_, projectsData, usersData] = await Promise.all([
      context.queryClient.ensureQueryData(
        getReadTasksApiV1TasksGetQueryOptions({ page: 1, size: 1000 }),
      ),
      context.queryClient.ensureQueryData(
        getReadProjectsApiV1ProjectsGetQueryOptions({ page: 1, size: 1000 }),
      ),
      context.queryClient.ensureQueryData(
        getReadUsersApiV1UsersGetQueryOptions(),
      ),
    ])

    const currentUserId = getCurrentUserId()
    const currentUser =
      currentUserId != null
        ? (usersData?.items.find((u) => u.id === currentUserId) ?? null)
        : null

    const project = projectsData?.items.find((p) => p.id === projectId) ?? null

    return { project, users: usersData, currentUser }
  },
})

function ProjectBacklogPage() {
  const { project, users, currentUser } = Route.useLoaderData()

  const { projectId } = Route.useParams()
  const { data: allTasksData } = useReadTasksApiV1TasksGet({
    page: 1,
    size: 1000,
  })
  const tasks =
    allTasksData?.items.filter((t) => t.projectId === projectId) ?? []

  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  const statusFilter: TaskStatus = (search.status as TaskStatus) ?? 'BACKLOG'

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false
    if (search.assigneeId && t.assigneeId !== search.assigneeId) return false

    const query = search.q?.trim()
    if (query) {
      const qLower = query.toLowerCase()
      const titleMatch = t.title.toLowerCase().includes(qLower)
      const shortIdMatch = t.shortId.toLowerCase().includes(qLower)
      if (!titleMatch && !shortIdMatch) return false
    }

    return true
  })

  function updateSearch(partial: Partial<typeof search>) {
    navigate({
      search: (prev) => ({
        ...prev,
        ...partial,
      }),
    })
  }

  const handleAssigneeChange = (value: string) => {
    updateSearch({ assigneeId: value === 'all' ? undefined : value })
  }

  const handleStatusChange = (value: TaskStatus) => {
    updateSearch({ status: value })
  }

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    updateSearch({ q: next === '' ? undefined : next })
  }

  const projectName = project?.name ?? 'Project'

  const usersById = new Map(users?.items.map((u) => [u.id, u]) ?? [])

  const selectedTask = search.taskId
    ? (tasks.find((t) => t.id === search.taskId) ?? null)
    : null

  function onTaskClick(taskId: string) {
    updateSearch({ taskId })
  }

  return (
    <main className="container mx-auto space-y-6 px-4 py-4">
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Backlog
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Backlog for {projectName}
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          View and prioritize upcoming work in this project.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Select
            value={search.assigneeId ?? 'all'}
            onValueChange={handleAssigneeChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Anyone</SelectItem>
              {users?.items.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(value) => handleStatusChange(value as TaskStatus)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="BACKLOG">Backlog</SelectItem>
              <SelectItem value="TO_DO">Todo</SelectItem>
              <SelectItem value="IN_PROGRESS">In progress</SelectItem>
              <SelectItem value="DONE">Done</SelectItem>
            </SelectContent>
          </Select>

          <div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto sm:flex-1 sm:justify-end">
            {project && currentUser && (
              <CreateTaskDialog
                projectId={project.id}
                currentUserId={currentUser.id}
                users={
                  users?.items.map((u) => ({
                    id: u.id,
                    name: u.name,
                    avatarUrl: u.avatarUrl,
                  })) ?? []
                }
                defaultStatus="BACKLOG"
                projectKey={project.key}
                triggerLabel="Create task"
              />
            )}
            <Input
              placeholder="Search issues"
              value={search.q ?? ''}
              onChange={handleSearchChange}
              className="w-full sm:max-w-xs"
            />
          </div>
        </div>
      </section>

      <section className="pb-4">
        {filteredTasks.length === 0 ? (
          <div className="rounded-lg border bg-card p-12 text-center">
            <p className="text-sm font-medium">No backlog issues yet</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Create a task in a project to start building your backlog.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Key</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead className="w-[80px] text-right">
                    Estimate
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => {
                  const assignee = task.assigneeId
                    ? usersById.get(task.assigneeId)
                    : undefined

                  return (
                    <TableRow
                      key={task.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => onTaskClick(task.id)}
                    >
                      <TableCell>
                        <span className="font-mono text-muted-foreground text-xs">
                          {task.shortId}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{task.title}</span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="border-dashed px-1.5 py-0 text-[0.68rem]"
                        >
                          {task.status === 'BACKLOG'
                            ? 'Backlog'
                            : task.status === 'TO_DO'
                              ? 'Todo'
                              : task.status === 'IN_PROGRESS'
                                ? 'In progress'
                                : 'Done'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="px-1.5 py-0 text-[0.68rem]"
                        >
                          {task.priority.toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {assignee ? (
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-[0.7rem]">
                                {assignee.name.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{assignee.name}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">
                            Unassigned
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {typeof task.estimate === 'number' ? (
                          <span className="text-muted-foreground text-sm">
                            {task.estimate} pts
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            —
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <TaskSheet
        task={selectedTask ?? null}
        projectId={project?.id ?? ''}
        users={
          users?.items.map((u) => ({
            id: u.id,
            name: u.name,
            avatarUrl: u.avatarUrl,
          })) ?? []
        }
        onClose={() =>
          navigate({
            search: (prev) => {
              const { taskId: _taskId, ...rest } = prev
              return rest
            },
          })
        }
      />
    </main>
  )
}

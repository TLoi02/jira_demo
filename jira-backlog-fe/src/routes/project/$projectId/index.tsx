import type { ChangeEvent } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { KanbanBoard } from '@/components/kanban-board'
import { TaskSheet } from '@/features/tasks/components/task-sheet'
import { CreateTaskDialog } from '@/features/tasks/components/create-task-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { getReadProjectsApiV1ProjectsGetQueryOptions } from '@/api/projects/projects'
import { getReadTasksApiV1TasksGetQueryOptions } from '@/api/tasks/tasks'
import { getReadUsersApiV1UsersGetQueryOptions } from '@/api/users/users'
import type { TaskPriority, TaskStatus } from '@/features/tasks/type'
import { getCurrentUserId, isAuthenticated } from '@/features/auth/auth'
import { useUpdateTaskApiV1TasksIdPatch } from '@/api/tasks/tasks'

const prioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'BLOCKER'])

export const Route = createFileRoute('/project/$projectId/')({
  component: ProjectPage,
  validateSearch: z.object({
    taskId: z.string().optional(),
    assignToMe: z.coerce.boolean().optional(),
    priority: prioritySchema.optional(),
    q: z.string().optional(),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps: { taskId }, context }) => {
    if (typeof window !== 'undefined' && !isAuthenticated()) {
      throw redirect({ to: '/login' })
    }

    const { projectId } = params

    const [allTasksData, projectsData, usersData] = await Promise.all([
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

    const tasks =
      allTasksData?.items.filter((t) => t.projectId === projectId) ?? []

    const project = projectsData?.items.find((p) => p.id === projectId) ?? null

    const task = taskId
      ? (allTasksData?.items.find((t) => t.id === taskId) ?? null)
      : null

    return { tasks, task, project, users: usersData, currentUser }
  },
})

function ProjectPage() {
  const { tasks, task, project, users, currentUser } = Route.useLoaderData()
  const usersById = new Map(users?.items.map((u) => [u.id, u]) ?? [])
  const navigate = Route.useNavigate()
  const search = Route.useSearch()

  const { mutate: updateTask } = useUpdateTaskApiV1TasksIdPatch()

  const filteredTasks = tasks.filter((t) => {
    if (search.assignToMe && currentUser && t.assigneeId !== currentUser.id) {
      return false
    }

    if (search.priority && t.priority !== search.priority) return false

    const query = search.q?.trim()
    if (query) {
      const qLower = query.toLowerCase()
      const titleMatch = t.title.toLowerCase().includes(qLower)
      const shortIdMatch = t.shortId.toLowerCase().includes(qLower)
      if (!titleMatch && !shortIdMatch) return false
    }

    return true
  })

  function onTaskClick(taskId: string) {
    navigate({
      search: (prev) => ({ ...prev, taskId }),
    })
  }

  function updateSearch(partial: Partial<typeof search>) {
    navigate({
      search: (prev) => ({ ...prev, ...partial }),
    })
  }

  const handleAssignToMeChange = (checked: boolean | 'indeterminate') => {
    updateSearch({ assignToMe: checked === true ? true : undefined })
  }

  const handlePriorityChange = (value: string) => {
    updateSearch({
      priority: value === 'all' ? undefined : (value as TaskPriority),
    })
  }

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    updateSearch({ q: next === '' ? undefined : next })
  }

  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
    updateTask({
      id: taskId,
      data: { status },
    })
  }

  return (
    <main className="container mx-auto space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-nowrap items-center gap-4">
          {currentUser && (
            <div className="flex items-center gap-2">
              <Checkbox
                id="assign-to-me"
                checked={search.assignToMe ?? false}
                onCheckedChange={handleAssignToMeChange}
              />
              <Label
                htmlFor="assign-to-me"
                className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 whitespace-nowrap"
              >
                Assign to me
              </Label>
            </div>
          )}

          <Select
            value={search.priority ?? 'all'}
            onValueChange={handlePriorityChange}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="BLOCKER">Blocker</SelectItem>
            </SelectContent>
          </Select>

          <Input
            placeholder="Search tasks"
            value={search.q ?? ''}
            onChange={handleSearchChange}
            className="w-full sm:max-w-xs"
          />
        </div>

        {project && currentUser && (
          <div className="flex items-center gap-3">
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
              projectKey={project.key}
              triggerLabel="Create task"
            />
            <span className="text-muted-foreground text-sm">
              Signed in as {currentUser.name}
            </span>
          </div>
        )}
      </div>

      <KanbanBoard
        data={filteredTasks}
        onTaskClick={onTaskClick}
        onUpdateTaskStatus={handleUpdateTaskStatus}
        usersById={usersById}
      />
      <TaskSheet
        task={task ?? null}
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

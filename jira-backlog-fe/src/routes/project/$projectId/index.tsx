import type { ChangeEvent } from 'react'
import { useEffect } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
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
import { useReadProjectsApiV1ProjectsGet } from '@/api/projects/projects'
import {
  getReadTasksApiV1TasksGetQueryKey,
  useReadTasksApiV1TasksGet,
  useUpdateTaskApiV1TasksIdPatch,
} from '@/api/tasks/tasks'
import { useReadUsersApiV1UsersGet } from '@/api/users/users'
import type { TaskPriority, TaskStatus } from '@/features/tasks/type'
import { getCurrentUserId, isAuthenticated } from '@/features/auth/auth'

const prioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'BLOCKER'])

export const Route = createFileRoute('/project/$projectId/')({
  component: ProjectPage,
  validateSearch: z.object({
    taskId: z.string().optional(),
    assignToMe: z.coerce.boolean().optional(),
    priority: prioritySchema.optional(),
    q: z.string().optional(),
  }),
})

function ProjectPage() {
  const navigate = Route.useNavigate()
  const search = Route.useSearch()
  const { projectId } = Route.useParams()
  const queryClient = useQueryClient()
  const router = useRouter()

  useEffect(() => {
    if (typeof window !== 'undefined' && !isAuthenticated()) {
      navigate({ to: '/login' })
    }
  }, [navigate])

  const { data: allTasksData } = useReadTasksApiV1TasksGet({
    page: 1,
    size: 1000,
  })
  const { data: projectsData } = useReadProjectsApiV1ProjectsGet({
    page: 1,
    size: 1000,
  })
  const { data: usersData } = useReadUsersApiV1UsersGet()

  const currentUserId = getCurrentUserId()
  const currentUser =
    currentUserId != null
      ? (usersData?.items.find((u) => u.id === currentUserId) ?? null)
      : null

  const tasks =
    allTasksData?.items.filter((t) => t.projectId === projectId) ?? []

  const project = projectsData?.items.find((p) => p.id === projectId) ?? null

  const task = search.taskId
    ? (allTasksData?.items.find((t) => t.id === search.taskId) ?? null)
    : null

  const usersById = new Map(usersData?.items.map((u) => [u.id, u]) ?? [])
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
    updateTask(
      {
        id: taskId,
        data: { status },
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getReadTasksApiV1TasksGetQueryKey(),
          })
          router.invalidate()
        },
      },
    )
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
                usersData?.items.map((u) => ({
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
          usersData?.items.map((u) => ({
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

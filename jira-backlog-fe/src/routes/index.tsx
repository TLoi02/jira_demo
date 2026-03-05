import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { useReadTasksApiV1TasksGet } from '@/api/tasks/tasks'
import { useReadProjectsApiV1ProjectsGet } from '@/api/projects/projects'
import { getCurrentUserId, isAuthenticated } from '@/features/auth/auth'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Task, Project } from '@/api/jiraBacklogAPI.schemas'
import { ScrollArea } from '@/components/ui/scroll-area'

type ProjectSummary = Project & {
  openIssuesCount: number
  myIssuesCount: number
}

function statusLabel(status: Task['status']): string {
  switch (status) {
    case 'IN_PROGRESS':
      return 'In progress'
    case 'TO_DO':
      return 'Todo'
    case 'BACKLOG':
      return 'Backlog'
    case 'DONE':
      return 'Done'
    default:
      return status
  }
}

export const Route = createFileRoute('/')({
  component: DashboardPage,
  validateSearch: z.object({
    taskId: z.string().optional(),
  }),
  beforeLoad: () => {
    if (typeof window !== 'undefined' && !isAuthenticated()) {
      throw redirect({ to: '/login' })
    }
  },
})

function DashboardPage() {
  const navigate = Route.useNavigate()
  const currentUserId = getCurrentUserId()
  const { data: tasksData } = useReadTasksApiV1TasksGet(
    { page: 1, size: 1000 },
    { query: { select: (data) => data.items } },
  )
  const { data: projectsData } = useReadProjectsApiV1ProjectsGet(
    { page: 1, size: 1000 },
    { query: { select: (data) => data.items } },
  )

  const tasks = (tasksData ?? []) as Task[]
  const projects = (projectsData ?? []) as Project[]

  const myTasks = currentUserId
    ? tasks.filter((t) => t.assigneeId === currentUserId)
    : []

  const projectSummaries: ProjectSummary[] = projects.map((project) => {
    const projectTasks = tasks.filter((t) => t.projectId === project.id)
    const openIssuesCount = projectTasks.filter(
      (t) => t.status !== 'DONE',
    ).length
    const myIssuesCount = currentUserId
      ? projectTasks.filter(
          (t) => t.status !== 'DONE' && t.assigneeId === currentUserId,
        ).length
      : 0
    return {
      ...project,
      openIssuesCount,
      myIssuesCount,
    }
  })

  function onTaskClick(taskId: string) {
    navigate({
      to: '/',
      search: (prev) => ({ ...prev, taskId }),
    })
  }

  const hasMyTasks = myTasks.length > 0
  const projectsToShow = projectSummaries.slice(0, 6)

  return (
    <DashboardLayout>
      <main className="container space-y-6 px-4 py-4 mx-auto">
        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Dashboard
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Stay on top of your work.
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            See your tasks across projects, jump into boards, and create new
            work quickly.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild size="sm">
              <Link to="/">Open a project</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/">Backlog overview</Link>
            </Button>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)]">
          <Card className="min-h-[220px]">
            <CardHeader className="flex flex-row items-baseline justify-between gap-2">
              <div>
                <CardTitle>My tasks</CardTitle>
                <CardDescription>
                  Tasks assigned to you across all projects.
                </CardDescription>
              </div>
              {hasMyTasks && (
                <Badge variant="outline" className="shrink-0">
                  {myTasks.length}
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              {hasMyTasks ? (
                <ScrollArea className="h-[300px]">
                  <ul className="divide-y">
                    {myTasks.map((task) => (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => onTaskClick(task.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted/60"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {task.shortId}{' '}
                              <span className="text-muted-foreground">
                                · {task.title}
                              </span>
                            </p>
                          </div>
                          <Badge variant="outline" className="shrink-0">
                            {statusLabel(task.status)}
                          </Badge>
                        </button>
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              ) : (
                <p className="text-muted-foreground text-sm">
                  You don't have any open tasks yet. Once tasks are assigned to
                  you, they'll show up here.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Projects</CardTitle>
              <CardDescription>
                Jump into the boards you work with most.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {projectsToShow.length > 0 ? (
                <ul className="space-y-2">
                  {projectsToShow.map((project) => (
                    <li
                      key={project.id}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {project.name}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {project.openIssuesCount} open ·{' '}
                          {project.myIssuesCount} mine
                        </p>
                      </div>
                      <Button asChild variant="outline" size="xs">
                        <Link
                          to="/project/$projectId"
                          params={{ projectId: project.id }}
                        >
                          Open board
                        </Link>
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No projects yet. Create one to get started.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
    </DashboardLayout>
  )
}

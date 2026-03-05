import { ProjectLayout } from '@/components/layout/project-layout'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { isAuthenticated } from '@/features/auth/auth'

export const Route = createFileRoute('/project/$projectId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = Route.useParams()

  if (typeof window !== 'undefined' && !isAuthenticated()) {
    throw redirect({ to: '/login' })
  }

  return (
    <ProjectLayout projectId={projectId}>
      <Outlet />
    </ProjectLayout>
  )
}

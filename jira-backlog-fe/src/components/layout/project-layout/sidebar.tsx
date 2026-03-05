import { KanbanSquare, ListTodo } from 'lucide-react'
import { Link } from '@tanstack/react-router'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'

type ProjectSidebarProps = {
  projectId: string
}

export function ProjectSidebar({ projectId }: ProjectSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Project</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link
                  to="/project/$projectId"
                  params={{ projectId }}
                  activeProps={{ 'data-active': true }}
                  activeOptions={{ exact: true }}
                >
                  <KanbanSquare />
                  <span>Board</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link
                  to="/project/$projectId/backlog"
                  params={{ projectId }}
                  activeProps={{ 'data-active': true }}
                  activeOptions={{ exact: true }}
                >
                  <ListTodo />
                  <span>Backlog</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}

export function ProjectSidebarInset({
  children,
}: {
  children: React.ReactNode
}) {
  return <SidebarInset>{children}</SidebarInset>
}

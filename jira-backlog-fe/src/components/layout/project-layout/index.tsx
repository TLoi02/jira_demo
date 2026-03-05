import React from 'react'
import { SidebarProvider } from '@/components/ui/sidebar'
import { ProjectSidebar, ProjectSidebarInset } from './sidebar'
import { Header } from './header'

type Props = {
  children: React.ReactNode
  projectId: string
}

export const ProjectLayout = ({ children, projectId }: Props) => {
  return (
    <SidebarProvider>
      <ProjectSidebar projectId={projectId} />
      <ProjectSidebarInset>
        <Header />
        {children}
      </ProjectSidebarInset>
    </SidebarProvider>
  )
}

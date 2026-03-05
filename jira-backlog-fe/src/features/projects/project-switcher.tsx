import { useNavigate, useParams } from '@tanstack/react-router'
import { useComboboxAnchor, ComboboxContent } from '@/components/ui/combobox'
import { cn } from '@/lib/utils'
import {
  Combobox,
  ComboboxInput,
  ComboboxList,
  ComboboxItem,
} from '@/components/ui/combobox'
import { useReadProjectsApiV1ProjectsGet } from '@/api/projects/projects'
import type { Project } from '@/api/jiraBacklogAPI.schemas'
type ProjectSwitcherProps = {
  className?: string
}

export function ProjectSwitcher({ className }: ProjectSwitcherProps) {
  const { projectId } = useParams({ from: '/project/$projectId' })
  const navigate = useNavigate()
  const anchorRef = useComboboxAnchor()

  const { data, isLoading } = useReadProjectsApiV1ProjectsGet(
    { page: 1, size: 1000 },
    {
      query: {
        select: (data) => data.items,
      },
    },
  )

  const currentProject = data?.find(
    (project: Project) => project.id === projectId,
  )

  const handleChange = (projectId: string) => {
    navigate({
      to: '/project/$projectId',
      params: { projectId },
    })
  }

  const disabled = isLoading || data?.length === 0

  return (
    <div ref={anchorRef} className={cn('min-w-[220px]', className)}>
      <Combobox
        value={projectId}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            handleChange(value)
          }
        }}
        itemToStringLabel={(value) =>
          data?.find((project: Project) => project.id === value)?.name ?? ''
        }
      >
        <ComboboxInput
          placeholder={
            isLoading
              ? 'Loading projects…'
              : data?.length === 0
                ? 'No projects found'
                : currentProject
                  ? currentProject.name
                  : 'Select a project…'
          }
          disabled={disabled}
        />

        <ComboboxContent anchor={anchorRef.current}>
          <ComboboxList>
            {data?.map((project: Project) => (
              <ComboboxItem key={project.id} value={project.id}>
                <span className="truncate">{project.name}</span>
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

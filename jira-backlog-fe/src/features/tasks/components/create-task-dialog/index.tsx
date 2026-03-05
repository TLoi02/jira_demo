import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

import { getReadTasksApiV1TasksGetQueryKey } from '@/api/tasks/tasks'
import type { TaskStatus } from '@/features/tasks/type'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { CreateTaskForm } from './create-task-form'
import type { CreateTaskFormValues } from './create-task-form'
import { useCreateTaskApiV1TasksPost } from '@/api/tasks/tasks'

export type CreateTaskDialogProps = {
  projectId: string
  currentUserId: string
  users: { id: string; name: string; avatarUrl?: string | null }[]
  projectKey?: string
  triggerLabel?: string
  defaultStatus?: TaskStatus
  trigger?: React.ReactNode
  onCreated?: () => void
  onOpenChange?: (open: boolean) => void
}

export function CreateTaskDialog({
  projectId,
  currentUserId,
  users,
  projectKey,
  triggerLabel = 'Create task',
  defaultStatus = 'BACKLOG',
  trigger,
  onCreated,
  onOpenChange,
}: CreateTaskDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const router = useRouter()
  const { mutateAsync: createTaskApiV1TasksPost, isPending } =
    useCreateTaskApiV1TasksPost()
  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    onOpenChange?.(next)
  }

  const handleSubmit = async (values: CreateTaskFormValues) => {
    const estimateTrimmed = String(values.estimate ?? '').trim()
    const estimate = estimateTrimmed === '' ? null : Number(estimateTrimmed)
    const parsedEstimate =
      estimate != null && !Number.isNaN(estimate) ? estimate : null

    try {
      await createTaskApiV1TasksPost({
        data: {
          projectId,
          reporterId: currentUserId,
          title: values.title,
          description: values.description || null,
          status: values.status,
          priority: values.priority,
          assigneeId: values.assigneeId || null,
          estimate: parsedEstimate,
          order: 0,
        },
      })
      toast.success('Task created')
      setOpen(false)
      onCreated?.()
      await queryClient.invalidateQueries({
        queryKey: getReadTasksApiV1TasksGetQueryKey(),
      })
      await router.invalidate()
    } catch (error) {
      toast.error('Failed to create task')
      console.error(error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger != null ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button size="sm">{triggerLabel}</Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-2xl md:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
          <DialogDescription>
            {projectKey
              ? `Add a new task to this project. It will appear in the backlog and board.`
              : 'Add a new task. Fill in the details below.'}
          </DialogDescription>
        </DialogHeader>
        <CreateTaskForm
          key={open ? `${defaultStatus}-${projectId}` : 'closed'}
          defaultStatus={defaultStatus}
          users={users}
          onSubmit={handleSubmit}
          onCancel={() => handleOpenChange(false)}
          isPending={isPending}
        />
      </DialogContent>
    </Dialog>
  )
}

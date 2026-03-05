import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'

import { getReadTasksApiV1TasksGetQueryKey } from '@/api/tasks/tasks'
import type { TaskPriority, TaskStatus, TaskType } from '@/features/tasks/type'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  useUpdateTaskApiV1TasksIdPatch,
  useDeleteTaskApiV1TasksIdDelete,
} from '@/api/tasks/tasks'

type TaskFormValues = {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId: string
  estimate: string
}

export type UserOption = { id: string; name: string; avatarUrl?: string | null }

export type TaskSheetProps = {
  task?: TaskType | null
  projectId: string
  users?: UserOption[]
  onClose?: () => void
}

export function TaskSheet({
  task,
  projectId,
  users = [],
  onClose,
}: TaskSheetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const router = useRouter()
  const { mutate: updateTaskApiV1TasksIdPatch, isPending: isUpdatingTask } =
    useUpdateTaskApiV1TasksIdPatch()
  const { mutate: deleteTaskApiV1TasksIdDelete, isPending: isDeletingTask } =
    useDeleteTaskApiV1TasksIdDelete()

  const form = useForm<TaskFormValues>({
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'BACKLOG',
      priority: task?.priority ?? 'MEDIUM',
      assigneeId: task?.assigneeId ?? '',
      estimate: task?.estimate != null ? String(task.estimate) : '',
    },
  })

  useEffect(() => {
    if (task) {
      setIsOpen(true)
      form.reset({
        title: task.title,
        description: task.description ?? '',
        status: task.status,
        priority: task.priority,
        assigneeId: task.assigneeId ?? '',
        estimate: task.estimate != null ? String(task.estimate) : '',
      })
    } else {
      setIsOpen(false)
    }
  }, [task, form])

  async function onSubmit(values: TaskFormValues) {
    if (!task) return

    const parsedEstimate =
      values.estimate.trim() === '' ? null : Number(values.estimate)

    updateTaskApiV1TasksIdPatch(
      {
        id: task.id,
        data: {
          title: values.title,
          description: values.description || null,
          status: values.status,
          priority: values.priority,
          assigneeId: values.assigneeId || null,
          estimate: Number.isNaN(Number(parsedEstimate))
            ? null
            : parsedEstimate,
        },
      },
      {
        onSuccess: async () => {
          toast.success('Task updated')
          handleOpenChange(false)
          await queryClient.invalidateQueries({
            queryKey: getReadTasksApiV1TasksGetQueryKey(),
          })
          router.invalidate()
        },
        onError: (error) => {
          toast.error('Failed to update task')
          console.error(error)
        },
      },
    )
  }

  function handleDelete() {
    if (!task) return
    deleteTaskApiV1TasksIdDelete(
      { id: task.id },
      {
        onSuccess: async () => {
          toast.success('Task deleted')
          handleOpenChange(false)
          await queryClient.invalidateQueries({
            queryKey: getReadTasksApiV1TasksGetQueryKey(),
          })
          router.invalidate()
          router.navigate({
            to: '/project/$projectId',
            params: { projectId },
            search: {},
          })
        },
        onError: (error) => {
          toast.error('Failed to delete task')
          console.error(error)
        },
      },
    )
  }

  const isBusy = isUpdatingTask || isDeletingTask

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) {
      onClose?.()
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent className="px-4 sm:max-w-xl md:max-w-2xl lg:max-w-3xl">
        <SheetHeader>
          <SheetTitle>{task?.title}</SheetTitle>
          <SheetDescription>Edit task details and estimate.</SheetDescription>
        </SheetHeader>
        {task && (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-6 space-y-4"
            >
              <FormField
                control={form.control}
                name="title"
                rules={{ required: 'Title is required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={4}
                        className="resize-y min-h-[100px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="BACKLOG">Backlog</SelectItem>
                          <SelectItem value="TO_DO">Todo</SelectItem>
                          <SelectItem value="IN_PROGRESS">
                            In progress
                          </SelectItem>
                          <SelectItem value="DONE">Done</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="LOW">Low</SelectItem>
                          <SelectItem value="MEDIUM">Medium</SelectItem>
                          <SelectItem value="HIGH">High</SelectItem>
                          <SelectItem value="BLOCKER">Blocker</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="assigneeId"
                render={({ field }) => {
                  const selectedUser = field.value
                    ? users.find((u) => u.id === field.value)
                    : null
                  return (
                    <FormItem>
                      <FormLabel>Assignee</FormLabel>
                      <Select
                        value={field.value || 'unassigned'}
                        onValueChange={(v) =>
                          field.onChange(v === 'unassigned' ? '' : v)
                        }
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            {selectedUser ? (
                              <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarImage
                                    src={selectedUser.avatarUrl ?? undefined}
                                  />
                                  <AvatarFallback className="text-xs">
                                    {selectedUser.name
                                      .slice(0, 2)
                                      .toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <span>{selectedUser.name}</span>
                              </div>
                            ) : (
                              <SelectValue placeholder="Unassigned" />
                            )}
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {users.map((u) => (
                            <SelectItem key={u.id} value={u.id}>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarImage src={u.avatarUrl ?? undefined} />
                                  <AvatarFallback className="text-xs">
                                    {u.name.slice(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <span>{u.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )
                }}
              />

              <FormField
                control={form.control}
                name="estimate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimate (story points)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-between gap-2 pt-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="text-destructive border-destructive/50 hover:bg-destructive/10"
                      disabled={isBusy}
                    >
                      Remove task
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Are you sure you want to remove this task?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. The task will be
                        permanently removed from the board.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel
                        variant="outline"
                        size="default"
                        disabled={isDeletingTask}
                      >
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        size="default"
                        disabled={isDeletingTask}
                        onClick={handleDelete}
                      >
                        {isDeletingTask ? 'Removing…' : 'Remove'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <div className="ml-auto flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleOpenChange(false)}
                    disabled={isBusy}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isBusy}>
                    {isUpdatingTask ? 'Saving…' : 'Save changes'}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        )}
      </SheetContent>
    </Sheet>
  )
}

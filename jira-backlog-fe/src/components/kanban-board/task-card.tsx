import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cva } from 'class-variance-authority'
import { GripVertical } from 'lucide-react'
import type { TaskType } from '@/features/tasks/type'

interface TaskCardProps {
  task: TaskType
  isOverlay?: boolean
  onTaskClick?: (taskId: string) => void
  usersById?: Map<string, { name: string }>
}

export interface TaskDragData {
  type: 'Task'
  task: TaskType
}

export function TaskCard({
  task,
  isOverlay,
  onTaskClick,
  usersById,
}: TaskCardProps) {
  const assignee = task.assigneeId ? usersById?.get(task.assigneeId) : undefined
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    } satisfies TaskDragData,
    attributes: {
      roleDescription: 'Task',
    },
  })

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  }

  const variants = cva('', {
    variants: {
      dragging: {
        over: 'ring-2 opacity-30',
        overlay: 'ring-2 ring-primary',
      },
    },
  })

  return (
    <Card
      onClick={() => onTaskClick?.(task.id)}
      ref={setNodeRef}
      style={style}
      className={variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined,
      })}
    >
      <CardHeader className="px-3 py-3 flex flex-row items-center justify-between border-b-2 border-secondary relative gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant={'ghost'}
            {...attributes}
            {...listeners}
            className="p-1 text-secondary-foreground/50 -ml-2 h-auto cursor-grab"
          >
            <span className="sr-only">Move task</span>
            <GripVertical />
          </Button>
          <p className="truncate">{task.title}</p>
        </div>
      </CardHeader>
      <CardContent className="px-3 pt-3 pb-2 text-left whitespace-pre-wrap">
        {task.description}
      </CardContent>
      {assignee && (
        <div className="px-3 pb-3 pt-0">
          <p className="text-muted-foreground text-xs truncate">
            {assignee.name}
          </p>
        </div>
      )}
    </Card>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { BoardColumn, BoardContainer } from './board-column'
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  KeyboardSensor,
  TouchSensor,
  MouseSensor,
} from '@dnd-kit/core'
import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  Announcements,
} from '@dnd-kit/core'
import { SortableContext, arrayMove } from '@dnd-kit/sortable'
import { TaskCard } from './task-card'
import type { Column } from './board-column'
import { hasDraggableData } from './helpers/has-draggable-data'
import { coordinateGetter } from './helpers/multiple-container-keyboard-preset'
import type { User } from '@/api/jiraBacklogAPI.schemas'
import type { TaskStatus, TaskType } from '@/features/tasks/type'

const defaultCols: Column[] = [
  { id: 'TO_DO', title: 'Todo' },
  { id: 'IN_PROGRESS', title: 'In progress' },
  { id: 'DONE', title: 'Done' },
]

export type ColumnId = Column['id']

type WorkflowSettings = {
  confirmDoneBackward?: boolean
}

type BoardSettings = {
  columns?: {
    status: ColumnId
    title: string
    visible: boolean
    order: number
  }[]
  workflow?: WorkflowSettings
}

interface KanbanBoardProps {
  data: TaskType[]
  onTaskClick: (taskId: string) => void
  readOnly?: boolean
  settings?: BoardSettings
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void
  usersById?: Map<string, User>
}

export function KanbanBoard({
  data,
  onTaskClick,
  readOnly = false,
  settings,
  onUpdateTaskStatus,
  usersById,
}: KanbanBoardProps) {
  const initialColumns =
    settings?.columns && settings.columns.length > 0
      ? settings.columns
          .filter((col) => col.visible)
          .sort((a, b) => a.order - b.order)
          .map<Column>((col) => ({
            id: col.status,
            title: col.title,
          }))
      : defaultCols

  const [columns, setColumns] = useState<Column[]>(initialColumns)
  const pickedUpTaskColumn = useRef<ColumnId | null>(null)
  const lastDraggedTask = useRef<{ id: string; status: TaskStatus } | null>(
    null,
  )
  const columnsId = useMemo(() => columns.map((col) => col.id), [columns])

  const [tasks, setTasks] = useState<TaskType[]>(data)

  useEffect(() => {
    setTasks(data)
  }, [data])

  const [activeColumn, setActiveColumn] = useState<Column | null>(null)

  const [activeTask, setActiveTask] = useState<TaskType | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: coordinateGetter,
    }),
  )

  function getDraggingTaskData(taskId: string, status: TaskStatus) {
    const tasksInColumn = tasks.filter((task) => task.status === status)
    const taskPosition = tasksInColumn.findIndex((task) => task.id === taskId)
    const column = columns.find((col) => col.id === status)
    return {
      tasksInColumn,
      taskPosition,
      column,
    }
  }

  const announcements: Announcements = {
    onDragStart({ active }) {
      if (!hasDraggableData(active)) return
      if (active.data.current?.type === 'Column') {
        const startColumnIdx = columnsId.findIndex((id) => id === active.id)
        const startColumn = columns[startColumnIdx]
        return `Picked up Column ${startColumn?.title} at position: ${
          startColumnIdx + 1
        } of ${columnsId.length}`
      } else if (active.data.current?.type === 'Task') {
        pickedUpTaskColumn.current = active.data.current.task.status
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          active.data.current.task.id,
          pickedUpTaskColumn.current,
        )
        return `Picked up Task ${
          active.data.current.task.title
        } at position: ${taskPosition + 1} of ${
          tasksInColumn.length
        } in column ${column?.title}`
      }
    },
    onDragOver({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) return

      if (
        active.data.current?.type === 'Column' &&
        over.data.current?.type === 'Column'
      ) {
        const overColumnIdx = columnsId.findIndex((id) => id === over.id)
        return `Column ${active.data.current.column.title} was moved over ${
          over.data.current.column.title
        } at position ${overColumnIdx + 1} of ${columnsId.length}`
      } else if (
        active.data.current?.type === 'Task' &&
        over.data.current?.type === 'Task'
      ) {
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          over.data.current.task.id,
          over.data.current.task.status,
        )
        if (over.data.current.task.status !== pickedUpTaskColumn.current) {
          return `Task ${
            active.data.current.task.title
          } was moved over column ${column?.title} in position ${
            taskPosition + 1
          } of ${tasksInColumn.length}`
        }
        return `Task was moved over position ${taskPosition + 1} of ${
          tasksInColumn.length
        } in column ${column?.title}`
      }
    },
    onDragEnd({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) {
        pickedUpTaskColumn.current = null
        return
      }
      if (
        active.data.current?.type === 'Column' &&
        over.data.current?.type === 'Column'
      ) {
        const overColumnPosition = columnsId.findIndex((id) => id === over.id)

        return `Column ${
          active.data.current.column.title
        } was dropped into position ${overColumnPosition + 1} of ${
          columnsId.length
        }`
      } else if (
        active.data.current?.type === 'Task' &&
        over.data.current?.type === 'Task'
      ) {
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          over.data.current.task.id,
          over.data.current.task.status,
        )
        if (over.data.current.task.status !== pickedUpTaskColumn.current) {
          return `Task was dropped into column ${column?.title} in position ${
            taskPosition + 1
          } of ${tasksInColumn.length}`
        }
        return `Task was dropped into position ${taskPosition + 1} of ${
          tasksInColumn.length
        } in column ${column?.title}`
      }
      pickedUpTaskColumn.current = null
    },
    onDragCancel({ active }) {
      pickedUpTaskColumn.current = null
      if (!hasDraggableData(active)) return
      return `Dragging ${active.data.current?.type} cancelled.`
    },
  }

  function onDragStart(event: DragStartEvent) {
    if (!hasDraggableData(event.active)) return
    const data = event.active.data.current
    if (data?.type === 'Column') {
      setActiveColumn(data.column)
      return
    }

    if (data?.type === 'Task') {
      pickedUpTaskColumn.current = data.task.status
      lastDraggedTask.current = null
      setActiveTask(data.task)
      return
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveColumn(null)
    setActiveTask(null)

    const { active, over } = event
    if (!over || !hasDraggableData(active)) return

    const activeData = active.data.current

    if (activeData?.type === 'Task') {
      const originalStatus = pickedUpTaskColumn.current

      // Determine the target status based on where the task was dropped
      let targetStatus: TaskStatus | null = null
      if (hasDraggableData(over)) {
        const overData = over.data.current
        if (overData?.type === 'Task') {
          targetStatus = overData.task.status
        } else if (overData?.type === 'Column') {
          targetStatus = over.id as TaskStatus
        }
      }

      // Fallback to last dragged status if available
      if (!targetStatus && lastDraggedTask.current?.id === active.id) {
        targetStatus = lastDraggedTask.current.status
      }

      if (!originalStatus || !targetStatus) {
        pickedUpTaskColumn.current = null
        lastDraggedTask.current = null
        return
      }

      // Workflow rule: confirm when moving DONE backward
      const isMovingDoneBackward =
        originalStatus === 'DONE' && targetStatus !== 'DONE'
      const confirmDoneBackward =
        settings?.workflow?.confirmDoneBackward ?? true

      if (isMovingDoneBackward && confirmDoneBackward && !readOnly) {
        const ok = window.confirm(
          'This task is Done. Are you sure you want to move it back to an earlier status?',
        )
        if (!ok) {
          // Revert local status
          setTasks((prev) =>
            prev.map((task) =>
              task.id === active.id
                ? { ...task, status: originalStatus }
                : task,
            ),
          )
          pickedUpTaskColumn.current = null
          lastDraggedTask.current = null
          return
        }
      }

      // Check if the status actually changed compared to when we started dragging
      if (targetStatus !== originalStatus && !readOnly) {
        onUpdateTaskStatus(active.id as string, targetStatus)
      }

      pickedUpTaskColumn.current = null
      lastDraggedTask.current = null
      return
    }

    const isActiveAColumn = activeData?.type === 'Column'
    if (!isActiveAColumn) return

    setColumns((columns) => {
      const activeColumnIndex = columns.findIndex((col) => col.id === active.id)

      const overColumnIndex = columns.findIndex((col) => col.id === over.id)

      return arrayMove(columns, activeColumnIndex, overColumnIndex)
    })
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    if (!hasDraggableData(active) || !hasDraggableData(over)) return

    const activeData = active.data.current
    const overData = over.data.current

    const isActiveATask = activeData?.type === 'Task'
    const isOverATask = overData?.type === 'Task'

    if (!isActiveATask) return

    // Im dropping a Task over another Task
    if (isActiveATask && isOverATask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId)
        const overIndex = tasks.findIndex((t) => t.id === overId)
        const activeTask = tasks[activeIndex]
        const overTask = tasks[overIndex]
        if (activeTask && overTask && activeTask.status !== overTask.status) {
          activeTask.status = overTask.status
          lastDraggedTask.current = {
            id: activeTask.id,
            status: overTask.status,
          }
          return arrayMove(tasks, activeIndex, overIndex - 1)
        }

        return arrayMove(tasks, activeIndex, overIndex)
      })
    }

    const isOverAColumn = overData?.type === 'Column'

    // Im dropping a Task over a column
    if (isActiveATask && isOverAColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId)
        const activeTask = tasks[activeIndex]
        if (activeTask) {
          activeTask.status = overId as TaskStatus
          lastDraggedTask.current = {
            id: activeTask.id,
            status: overId as TaskStatus,
          }
          return arrayMove(tasks, activeIndex, activeIndex)
        }
        return tasks
      })
    }

    if (isActiveATask && (isOverATask || isOverAColumn)) {
      const overId = over.id
      const overStatus = isOverATask
        ? overData.task.status
        : (overId as TaskStatus)

      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId)
        const activeTask = tasks[activeIndex]

        if (activeTask && activeTask.status !== overStatus) {
          // Optimistically update the local task status
          const updatedTasks = [...tasks]
          updatedTasks[activeIndex] = { ...activeTask, status: overStatus }

          // Store the pending change in your ref
          lastDraggedTask.current = {
            id: activeId as string,
            status: overStatus,
          }

          return updatedTasks
        }
        return tasks
      })
    }
  }

  if (readOnly) {
    return (
      <BoardContainer>
        {columns.map((col) => (
          <BoardColumn
            key={col.id}
            column={col}
            tasks={tasks.filter((task) => task.status === col.id)}
            onTaskClick={onTaskClick}
            usersById={usersById}
          />
        ))}
      </BoardContainer>
    )
  }

  return (
    <DndContext
      accessibility={{
        announcements,
      }}
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
    >
      <BoardContainer>
        <SortableContext items={columnsId}>
          {columns.map((col) => (
            <BoardColumn
              key={col.id}
              column={col}
              tasks={tasks.filter((task) => task.status === col.id)}
              onTaskClick={onTaskClick}
              usersById={usersById}
            />
          ))}
        </SortableContext>
      </BoardContainer>

      {'document' in window &&
        createPortal(
          <DragOverlay>
            {activeColumn && (
              <BoardColumn
                isOverlay
                column={activeColumn}
                tasks={tasks.filter((task) => task.status === activeColumn.id)}
                onTaskClick={onTaskClick}
              />
            )}
            {activeTask && (
              <TaskCard
                task={activeTask}
                isOverlay
                onTaskClick={onTaskClick}
                usersById={usersById}
              />
            )}
          </DragOverlay>,
          document.body,
        )}
    </DndContext>
  )
}

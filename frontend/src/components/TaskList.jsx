import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import SortableTaskItem from './SortableTaskItem';

function TaskList({
  tasks,
  loading,
  selectedTask,
  onSelect,
  onEdit,
  onDelete,
  hasFilters,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onBulkDelete,
  onBulkStatusUpdate,
  onReorder
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = tasks.findIndex((t) => t._id === active.id);
      const newIndex = tasks.findIndex((t) => t._id === over.id);
      onReorder(arrayMove(tasks, oldIndex, newIndex));
    }
  };

  if (loading) return <p>Loading tasks...</p>;
  if (!tasks.length) {
    return hasFilters ? (
      <p>No tasks match your search/filter.</p>
    ) : (
      <p>No tasks yet. Create your first task.</p>
    );
  }

  return (
    <div className="task-list-container">
      <div className="list-header">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={tasks.length > 0 && selectedIds.length === tasks.length}
            onChange={(e) => onSelectAll(e.target.checked)}
          />
          <span>Select All ({selectedIds.length})</span>
        </label>
        {selectedIds.length > 0 && (
          <div className="bulk-actions">
            <button className="ghost sm" onClick={() => onBulkStatusUpdate("Completed")}>Mark Completed</button>
            <button className="danger sm" onClick={onBulkDelete}>Delete</button>
          </div>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={tasks.map(t => t._id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="task-list">
            {tasks.map((task) => (
              <SortableTaskItem
                key={task._id}
                task={task}
                selectedTask={selectedTask}
                onSelect={onSelect}
                onEdit={onEdit}
                onDelete={onDelete}
                selectedIds={selectedIds}
                onToggleSelect={onToggleSelect}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

export default TaskList;

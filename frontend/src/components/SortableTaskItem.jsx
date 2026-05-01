import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Edit2, Trash2, Calendar } from "lucide-react";

function SortableTaskItem({ task, selectedTask, onSelect, onEdit, onDelete, selectedIds, onToggleSelect }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1
  };

  const isActive = selectedTask?._id === task._id;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`task-item ${isActive ? "active" : ""}`}
    >
      <div className="task-item-content" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div className="drag-handle" {...attributes} {...listeners} style={{ cursor: 'grab', color: 'var(--text-secondary)', paddingTop: '0.25rem' }}>
          <GripVertical size={18} />
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              checked={selectedIds.includes(task._id)}
              onChange={(e) => {
                e.stopPropagation();
                onToggleSelect(task._id);
              }}
              style={{ width: 'auto' }}
            />
            <button
              className="task-title"
              type="button"
              onClick={() => onSelect(task)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                fontWeight: '600',
                textAlign: 'left',
                color: 'var(--text-primary)',
                flex: 1
              }}
            >
              {task.title}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
            <span className={`badge status-${task.status.toLowerCase().replace(" ", "-")}`}>
              {task.status}
            </span>
            <span className={`badge priority-${task.priority.toLowerCase()}`} style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
              {task.priority}
            </span>
            {task.dueDate && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Calendar size={12} />
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="row-actions" style={{ display: 'flex', gap: '0.25rem' }}>
          <button
            type="button"
            className="ghost sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            title="Edit"
          >
            <Edit2 size={16} />
          </button>
          <button
            type="button"
            className="ghost sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task._id);
            }}
            style={{ color: 'var(--danger)' }}
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </li>
  );
}

export default SortableTaskItem;

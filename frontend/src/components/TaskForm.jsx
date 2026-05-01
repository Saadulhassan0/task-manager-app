function TaskForm({ formState, setFormState, onSubmit, onCancel, isEditing }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={onSubmit} className="form">
      <h2>{isEditing ? "Edit Task" : "Create Task"}</h2>

      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        value={formState.title}
        onChange={handleChange}
        placeholder="Enter task title"
        required
      />

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        name="description"
        rows="4"
        value={formState.description}
        onChange={handleChange}
        placeholder="Describe the task"
      />

      <label htmlFor="status">Status</label>
      <select id="status" name="status" value={formState.status} onChange={handleChange}>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>

      <label htmlFor="priority">Priority</label>
      <select id="priority" name="priority" value={formState.priority} onChange={handleChange}>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <label htmlFor="category">Category</label>
      <input
        id="category"
        name="category"
        value={formState.category}
        onChange={handleChange}
        placeholder="e.g. Work, Personal, Shopping"
      />

      <label htmlFor="tags">Tags (comma-separated)</label>
      <input
        id="tags"
        name="tags"
        value={Array.isArray(formState.tags) ? formState.tags.join(", ") : formState.tags}
        onChange={(e) => {
          const val = e.target.value;
          setFormState((prev) => ({
            ...prev,
            tags: val.split(",").map((t) => t.trim()).filter((t) => t !== "")
          }));
        }}
        placeholder="e.g. urgent, feature, bug"
      />

      <label htmlFor="recurring">Recurring</label>
      <select id="recurring" name="recurring" value={formState.recurring} onChange={handleChange}>
        <option value="None">None</option>
        <option value="Daily">Daily</option>
        <option value="Weekly">Weekly</option>
        <option value="Monthly">Monthly</option>
      </select>

      <div className="subtasks-form-section">
        <label>Subtasks</label>
        {formState.subtasks && formState.subtasks.map((st, i) => (
          <div key={i} className="subtask-input-row">
            <input
              value={st.title}
              onChange={(e) => {
                const newSubtasks = [...formState.subtasks];
                newSubtasks[i].title = e.target.value;
                setFormState((prev) => ({ ...prev, subtasks: newSubtasks }));
              }}
              placeholder="Subtask title"
            />
            <button
              type="button"
              className="text-danger"
              onClick={() => {
                const newSubtasks = formState.subtasks.filter((_, idx) => idx !== i);
                setFormState((prev) => ({ ...prev, subtasks: newSubtasks }));
              }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="ghost"
          onClick={() => {
            setFormState((prev) => ({
              ...prev,
              subtasks: [...(prev.subtasks || []), { title: "", completed: false }]
            }));
          }}
        >
          + Add Subtask
        </button>
      </div>

      <label htmlFor="dueDate">Due Date</label>
      <input
        id="dueDate"
        name="dueDate"
        type="date"
        value={formState.dueDate}
        onChange={handleChange}
        min={new Date().toISOString().split("T")[0]}
        required
      />
      {formState.dueDate && new Date(formState.dueDate) < new Date(new Date().setHours(0, 0, 0, 0)) && (
        <p className="text-danger" style={{ marginTop: "-8px", marginBottom: "8px", fontSize: "12px", fontWeight: "600" }}>
          Due date cannot be in the past.
        </p>
      )}

      <div className="actions">
        <button
          type="submit"
          disabled={formState.dueDate && new Date(formState.dueDate) <= new Date()}
        >
          {isEditing ? "Update Task" : "Add Task"}
        </button>
        {isEditing ? (
          <button type="button" className="ghost" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

export default TaskForm;

import { useEffect, useMemo, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import TaskDetails from "./components/TaskDetails";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask
} from "./services/taskService";

const initialForm = {
  title: "",
  description: "",
  status: "Pending",
  dueDate: ""
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [formState, setFormState] = useState(initialForm);
  const [error, setError] = useState("");

  const completedPercentage = useMemo(() => {
    if (!tasks.length) return 0;
    const completed = tasks.filter((task) => task.status === "Completed").length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getTasks();
      setTasks(data);
      if (data.length && !selectedTask) {
        setSelectedTask(data[0]);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const resetForm = () => {
    setFormState(initialForm);
    setEditingTask(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      if (editingTask) {
        const updated = await updateTask(editingTask._id, formState);
        setTasks((prev) => prev.map((task) => (task._id === updated._id ? updated : task)));
        setSelectedTask(updated);
      } else {
        const created = await createTask(formState);
        setTasks((prev) => [created, ...prev]);
        setSelectedTask(created);
      }
      resetForm();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save task");
    }
  };

  const handleDelete = async (taskId) => {
    try {
      setError("");
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
      if (selectedTask?._id === taskId) {
        setSelectedTask(null);
      }
      if (editingTask?._id === taskId) {
        resetForm();
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to delete task");
    }
  };

  const startEdit = (task) => {
    setEditingTask(task);
    setSelectedTask(task);
    setFormState({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "Pending",
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Task Management System</h1>
        <p className="sub">Track, update, and complete your tasks.</p>
        <div className="progress-wrap">
          <span>Progress: {completedPercentage}%</span>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${completedPercentage}%` }} />
          </div>
        </div>
      </header>

      {error ? <p className="error">{error}</p> : null}

      <main className="layout">
        <section className="card">
          <TaskForm
            formState={formState}
            setFormState={setFormState}
            onSubmit={handleSubmit}
            onCancel={resetForm}
            isEditing={Boolean(editingTask)}
          />
        </section>

        <section className="card">
          <TaskList
            tasks={tasks}
            loading={loading}
            selectedTask={selectedTask}
            onSelect={setSelectedTask}
            onEdit={startEdit}
            onDelete={handleDelete}
          />
        </section>

        <section className="card">
          <TaskDetails task={selectedTask} />
        </section>
      </main>
    </div>
  );
}

export default App;

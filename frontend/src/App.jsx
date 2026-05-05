import { useEffect, useMemo, useState } from "react";
import { Menu, Search, Filter, Plus, ChevronRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import AuthForm from "./components/AuthForm";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import TaskDetails from "./components/TaskDetails";
import StatsDashboard from "./components/StatsDashboard";
import Sidebar from "./components/Sidebar";
import NotificationBell from "./components/NotificationBell";
import Profile from "./components/Profile";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  bulkDeleteTasks,
  bulkUpdateTasks,
  getSharedTasks
} from "./services/taskService";
import { getProfile, loginUser, registerUser } from "./services/authService";
import { initSocket, disconnectSocket } from "./services/socket";
import axios from "axios";

const initialForm = {
  title: "",
  description: "",
  status: "Pending",
  priority: "Medium",
  category: "General",
  tags: [],
  recurring: "None",
  subtasks: [],
  dueDate: ""
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [sharedTasks, setSharedTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [formState, setFormState] = useState(initialForm);
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("createdAt:desc");
  const [selectedIds, setSelectedIds] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [activeNav, setActiveNav] = useState("dashboard");
  const [notifications, setNotifications] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const checkNotifications = (taskList) => {
    const now = new Date();
    const soon = new Date();
    soon.setDate(now.getDate() + 1);

    const alerts = taskList.filter((t) => {
      if (t.status === "Completed") return false;
      const due = new Date(t.dueDate);
      return due < soon;
    }).map((t) => ({
      id: t._id,
      title: t.title,
      type: new Date(t.dueDate) < now ? "overdue" : "soon"
    }));

    setNotifications(alerts);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const completedPercentage = useMemo(() => {
    const activeTasks = activeNav === "shared" ? sharedTasks : tasks;
    if (!activeTasks.length) return 0;
    const completed = activeTasks.filter((task) => task.status === "Completed").length;
    return Math.round((completed / activeTasks.length) * 100);
  }, [tasks, sharedTasks, activeNav]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");

      if (activeNav === "shared") {
        const data = await getSharedTasks();
        setSharedTasks(data);
        if (data.length && !selectedTask) setSelectedTask(data[0]);
        return;
      }

      const filters = {
        search: searchQuery,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        sortBy
      };
      const data = await getTasks(filters);
      setTasks(data);
      checkNotifications(data);
      if (data.length && !selectedTask) {
        setSelectedTask(data[0]);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      getProfile(token)
        .then((response) => {
          setUser(response.user);
          setupSocket(token);
        })
        .catch(() => {
          localStorage.removeItem("token");
        });
    }
  }, []);

  const setupSocket = (token) => {
    const socket = initSocket(token);
    socket.on("notification", (data) => {
      toast(data.message, { icon: "🔔", duration: 5000 });
      setNotifications(prev => [{
        id: Date.now(),
        title: data.message,
        type: data.type === "TASK_SHARED" ? "soon" : "overdue"
      }, ...prev]);
      loadTasks();
    });
  };

  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user, searchQuery, statusFilter, priorityFilter, categoryFilter, sortBy, activeNav]);

  useEffect(() => {
    const activeTasks = activeNav === "shared" ? sharedTasks : tasks;
    if (!selectedTask) return;
    const stillVisible = activeTasks.some((task) => task._id === selectedTask._id);
    if (!stillVisible) {
      setSelectedTask(tasks[0] || null);
    }
  }, [tasks, selectedTask]);

  const resetForm = () => {
    setFormState(initialForm);
    setEditingTask(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask._id, formState);
        setTasks((prev) => prev.map((task) => (task._id === updated._id ? updated : task)));
        setSelectedTask(updated);
        toast.success("Task updated successfully");
      } else {
        const created = await createTask(formState);
        setTasks((prev) => [created, ...prev]);
        setSelectedTask(created);
        toast.success("Task created successfully");
      }
      resetForm();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save task");
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
      if (selectedTask?._id === taskId) {
        setSelectedTask(null);
      }
      if (editingTask?._id === taskId) {
        resetForm();
      }
      toast.success("Task deleted");
    } catch (err) {
      toast.error("Failed to delete task");
    }
  };

  const startEdit = (task) => {
    setEditingTask(task);
    setSelectedTask(task);
    setFormState({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "Pending",
      priority: task.priority || "Medium",
      category: task.category || "General",
      tags: task.tags || [],
      recurring: task.recurring || "None",
      subtasks: task.subtasks || [],
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
  };

  const handleAuthSubmit = async (mode, formData) => {
    try {
      setAuthLoading(true);
      const payload = mode === "register"
        ? { name: formData.name, email: formData.email, password: formData.password }
        : { email: formData.email, password: formData.password };

      const response = mode === "register" ? await registerUser(payload) : await loginUser(payload);
      localStorage.setItem("token", response.token);
      setUser(response.user);
      setupSocket(response.token);
      toast.success(mode === "register" ? "Welcome to TaskPro!" : "Welcome back!");
      await loadTasks();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Authentication failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    disconnectSocket();
    setUser(null);
    setTasks([]);
    setSharedTasks([]);
    setSelectedTask(null);
    setEditingTask(null);
    setSelectedIds([]);
    toast.success("Logged out successfully");
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectAll = (checked) => {
    setSelectedIds(checked ? tasks.map((t) => t._id) : []);
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.length} tasks?`)) return;
    try {
      await bulkDeleteTasks(selectedIds);
      setTasks((prev) => prev.filter((t) => !selectedIds.includes(t._id)));
      setSelectedIds([]);
      toast.success(`${selectedIds.length} tasks deleted`);
    } catch (err) {
      toast.error("Failed to delete tasks");
    }
  };

  const handleBulkStatusUpdate = async (status) => {
    try {
      await bulkUpdateTasks(selectedIds, { status });
      setTasks((prev) =>
        prev.map((t) => (selectedIds.includes(t._id) ? { ...t, status } : t))
      );
      setSelectedIds([]);
      toast.success("Tasks updated");
    } catch (err) {
      toast.error("Failed to update tasks");
    }
  };

  const handleReorder = async (newTasks) => {
    setTasks(newTasks);
    try {
      const updates = newTasks.map((task, index) => ({
        id: task._id,
        order: index
      }));
      const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";
      await axios.patch(`${baseUrl}/tasks/reorder`, { orders: updates }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
    } catch (err) {
      console.error("Failed to persist order", err);
    }
  };

  const handleExport = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";
      const response = await axios.get(`${baseUrl}/tasks/export/csv`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        responseType: "blob"
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "tasks.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Exported tasks to CSV");
    } catch (err) {
      toast.error("Failed to export tasks");
    }
  };

  return (
    <div className="app">
      <Toaster position="top-right" reverseOrder={false} />
      {user && (
        <>
          <div className="mobile-nav-toggle">
            <div className="logo-box">
              <CheckCircle2 className="logo-icon" />
              <span>TaskPro</span>
            </div>
            <button className="ghost sm" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
          </div>
          <Sidebar
            activeTab={activeNav}
            setActiveTab={setActiveNav}
            theme={theme}
            toggleTheme={toggleTheme}
            onLogout={handleLogout}
            user={user}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        </>
      )}

      <main className="main-content">
        {!user ? (
          <div className="auth-container">
            <header className="header" style={{ textAlign: 'center' }}>
              <CheckCircle2 size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
              <h1>TaskPro</h1>
              <p className="sub">Modern Task Management for Professionals</p>
            </header>
            <section className="card auth-card">
              <AuthForm onSubmit={handleAuthSubmit} loading={authLoading} />
            </section>
          </div>
        ) : (
          <>
            <header className="header">
              <div className="header-top">
                <div>
                  <h1>{activeNav === "dashboard" ? "Dashboard" : activeNav.charAt(0).toUpperCase() + activeNav.slice(1)}</h1>
                  <p className="sub">Welcome back, {user.name}!</p>
                </div>
                <div className="header-actions">
                  <NotificationBell notifications={notifications} />
                  <button className="ghost sm" onClick={handleExport}>
                    Export CSV
                  </button>
                </div>
              </div>

              {activeNav === "tasks" && (
                <div className="filters">
                  <div className="search-input-wrapper">
                    <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                      type="text"
                      placeholder="Search tasks..."
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                      <option value="All">All Status</option>
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
                      <option value="All">All Priority</option>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>
              )}
            </header>

            {activeNav === "dashboard" && (
              <StatsDashboard />
            )}

            {activeNav === "profile" && (
              <Profile user={user} theme={theme} toggleTheme={toggleTheme} />
            )}

            {(activeNav === "tasks" || activeNav === "shared") && (
              <div className="layout">
                {activeNav === "tasks" && (
                  <section className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                      <Plus size={20} color="var(--accent-primary)" />
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{editingTask ? "Edit Task" : "New Task"}</h3>
                    </div>
                    <TaskForm
                      formState={formState}
                      setFormState={setFormState}
                      onSubmit={handleSubmit}
                      onCancel={resetForm}
                      isEditing={Boolean(editingTask)}
                    />
                  </section>
                )}

                <section className="card" style={activeNav === "shared" ? { gridColumn: "span 2" } : {}}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <ChevronRight size={20} color="var(--accent-primary)" />
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{activeNav === "shared" ? "Shared with Me" : "My Tasks"}</h3>
                  </div>
                  <TaskList
                    tasks={activeNav === "shared" ? sharedTasks : tasks}
                    loading={loading}
                    selectedTask={selectedTask}
                    onSelect={setSelectedTask}
                    onEdit={startEdit}
                    onDelete={handleDelete}
                    hasFilters={activeNav === "tasks" && (Boolean(searchQuery.trim()) || statusFilter !== "All" || priorityFilter !== "All")}
                    selectedIds={selectedIds}
                    onToggleSelect={toggleSelect}
                    onSelectAll={selectAll}
                    onBulkDelete={handleBulkDelete}
                    onBulkStatusUpdate={handleBulkStatusUpdate}
                    onReorder={handleReorder}
                  />
                </section>

                <section className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <Clock size={20} color="var(--accent-primary)" />
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Details</h3>
                  </div>
                  <TaskDetails
                    task={selectedTask}
                    currentUser={user}
                    onUpdate={(updated) => {
                      if (activeNav === "shared") {
                        setSharedTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
                      } else {
                        setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
                      }
                      setSelectedTask(updated);
                    }}
                  />
                </section>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;

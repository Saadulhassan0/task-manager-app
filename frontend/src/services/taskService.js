import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5001"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getTasks = async (filters = {}) => {
  const { data } = await api.get("/tasks", { params: filters });
  return data;
};

export const getTaskById = async (id) => {
  const { data } = await api.get(`/tasks/${id}`);
  return data;
};

export const createTask = async (payload) => {
  const { data } = await api.post("/tasks", payload);
  return data;
};

export const updateTask = async (id, payload) => {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

export const getTaskHistory = async (id) => {
  const { data } = await api.get(`/tasks/${id}/history`);
  return data;
};

export const getTaskStats = async () => {
  const { data } = await api.get("/tasks/stats");
  return data;
};

export const getTaskTrends = async () => {
  const { data } = await api.get("/tasks/stats/trends");
  return data;
};

export const bulkUpdateTasks = async (ids, updates) => {
  const { data } = await api.patch("/tasks/bulk-update", { ids, updates });
  return data;
};

export const bulkDeleteTasks = async (ids) => {
  const { data } = await api.post("/tasks/bulk-delete", { ids });
  return data;
};

export const getSharedTasks = async () => {
  const { data } = await api.get("/tasks/shared");
  return data;
};

export const shareTask = async (id, email) => {
  const { data } = await api.put(`/tasks/${id}/share`, { email });
  return data;
};

export const uploadAttachment = async (id, file) => {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post(`/tasks/${id}/attachments`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
};

export const deleteAttachment = async (taskId, attachmentId) => {
  const { data } = await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
  return data;
};

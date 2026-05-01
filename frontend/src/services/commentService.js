import axios from "axios";

const API_URL = "http://localhost:5001/comments";

const getAuthConfig = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

export const getComments = async (taskId) => {
  const response = await axios.get(`${API_URL}/task/${taskId}`, getAuthConfig());
  return response.data;
};

export const addComment = async (taskId, content) => {
  const response = await axios.post(`${API_URL}/task/${taskId}`, { content }, getAuthConfig());
  return response.data;
};

export const deleteComment = async (commentId) => {
  const response = await axios.delete(`${API_URL}/${commentId}`, getAuthConfig());
  return response.data;
};

import { useEffect, useState } from "react";
import { getComments, addComment, deleteComment } from "../services/commentService";
import { getTaskHistory, updateTask } from "../services/taskService";

function TaskDetails({ task, onUpdate }) {
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("comments");

  useEffect(() => {
    if (task) {
      loadComments();
      loadHistory();
    }
  }, [task]);

  const handleToggleSubtask = async (index) => {
    try {
      const newSubtasks = [...task.subtasks];
      newSubtasks[index].completed = !newSubtasks[index].completed;
      const updated = await updateTask(task._id, { subtasks: newSubtasks });
      if (onUpdate) onUpdate(updated);
    } catch (err) {
      alert("Failed to update subtask");
    }
  };

  const loadHistory = async () => {
    try {
      const data = await getTaskHistory(task._id);
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history", err);
    }
  };

  const loadComments = async () => {
    try {
      setLoading(true);
      const data = await getComments(task._id);
      setComments(data);
    } catch (err) {
      console.error("Failed to load comments", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const added = await addComment(task._id, newComment);
      setComments((prev) => [...prev, added]);
      setNewComment("");
    } catch (err) {
      alert("Failed to add comment");
    }
  };

  const handleDeleteComment = async (id) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(id);
      setComments((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert("Failed to delete comment");
    }
  };

  if (!task) {
    return (
      <div>
        <h2>Task Details</h2>
        <p>Select a task to view details.</p>
      </div>
    );
  }

  return (
    <div className="task-details">
      <h2>Task Details</h2>
      <div className="details-grid">
        <p><strong>Title:</strong> {task.title}</p>
        <p><strong>Status:</strong> <span className={`badge status-${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span></p>
        <p><strong>Priority:</strong> <span className={`priority-${task.priority.toLowerCase()}`}>{task.priority}</span></p>
        <p><strong>Category:</strong> {task.category}</p>
        <p><strong>Recurring:</strong> {task.recurring}</p>
        <p><strong>Due Date:</strong> {new Date(task.dueDate).toLocaleDateString()}</p>
      </div>

      <div className="description-box">
        <strong>Description:</strong>
        <p>{task.description || "No description provided."}</p>
      </div>

      {task.subtasks && task.subtasks.length > 0 && (
        <div className="subtasks-section">
          <strong>Subtasks ({task.subtasks.filter(s => s.completed).length}/{task.subtasks.length})</strong>
          <div className="progress-track subtask-progress">
            <div
              className="progress-fill"
              style={{ width: `${(task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 100}%` }}
            />
          </div>
          <div className="subtasks-list">
            {task.subtasks.map((st, i) => (
              <div key={i} className="subtask-item">
                <input
                  type="checkbox"
                  checked={st.completed}
                  onChange={() => handleToggleSubtask(i)}
                />
                <span className={st.completed ? "completed" : ""}>{st.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {task.tags && task.tags.length > 0 && (
        <div className="tags-box">
          <strong>Tags:</strong>{" "}
          {task.tags.map((tag, i) => (
            <span key={i} className="tag-pill">{tag}</span>
          ))}
        </div>
      )}

      <hr />

      <div className="tabs">
        <button
          className={activeTab === "comments" ? "active" : ""}
          onClick={() => setActiveTab("comments")}
        >
          Comments ({comments.length})
        </button>
        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => setActiveTab("history")}
        >
          History ({history.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === "comments" ? (
          <div className="comments-section">
            {loading ? <p>Loading comments...</p> : (
              <div className="comments-list">
                {comments.map((comment) => (
                  <div key={comment._id} className="comment-item">
                    <div className="comment-header">
                      <strong>{comment.user.name}</strong>
                      <span>{new Date(comment.createdAt).toLocaleString()}</span>
                      <button className="text-danger" onClick={() => handleDeleteComment(comment._id)}>Delete</button>
                    </div>
                    <p>{comment.content}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddComment} className="comment-form">
              <textarea
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows="2"
              />
              <button type="submit">Post Comment</button>
            </form>
          </div>
        ) : (
          <div className="history-section">
            <div className="history-list">
              {history.map((item) => (
                <div key={item._id} className="history-item">
                  <div className="history-header">
                    <strong>{item.action}</strong>
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="history-details">{item.details}</p>
                  <p className="history-user">by {item.user.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskDetails;

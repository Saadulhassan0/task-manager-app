import { useEffect, useState } from "react";
import { getComments, addComment, deleteComment } from "../services/commentService";
import { getTaskHistory, updateTask, shareTask, uploadAttachment, deleteAttachment } from "../services/taskService";
import { Share2, Users, Send, Paperclip, File, Trash2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

function TaskDetails({ task, onUpdate, currentUser }) {
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("comments");
  const [shareEmail, setShareEmail] = useState("");
  const [showShare, setShowShare] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (task) {
      loadComments();
      loadHistory();
      setShowShare(false);
      setShareEmail("");
    }
  }, [task]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const updated = await uploadAttachment(task._id, file);
      if (onUpdate) onUpdate(updated);
      toast.success("File uploaded successfully");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (attachmentId) => {
    if (!window.confirm("Delete this attachment?")) return;
    try {
      const updated = await deleteAttachment(task._id, attachmentId);
      if (onUpdate) onUpdate(updated);
      toast.success("Attachment deleted");
    } catch (err) {
      toast.error("Failed to delete attachment");
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    if (!shareEmail.trim()) return;
    try {
      setSharing(true);
      const response = await shareTask(task._id, shareEmail);
      if (onUpdate) onUpdate(response.task);
      setShareEmail("");
      setShowShare(false);
      toast.success("Task shared successfully!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to share task");
    } finally {
      setSharing(false);
    }
  };

  const handleToggleSubtask = async (index) => {
    try {
      const isOwner = task.user?._id === currentUser?.id || task.user === currentUser?.id;
      if (!isOwner) {
        toast.error("Only the owner can update subtasks");
        return;
      }
      const newSubtasks = [...task.subtasks];
      newSubtasks[index].completed = !newSubtasks[index].completed;
      const updated = await updateTask(task._id, { subtasks: newSubtasks });
      if (onUpdate) onUpdate(updated);
    } catch (err) {
      toast.error("Failed to update subtask");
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
      toast.error("Failed to add comment");
    }
  };

  const handleDeleteComment = async (id) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(id);
      setComments((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      toast.error("Failed to delete comment");
    }
  };

  if (!task) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
        <Users size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
        <h3>No Task Selected</h3>
        <p>Select a task from the list to view its details, history, and comments.</p>
      </div>
    );
  }

  const isOwner = task.user?._id === currentUser?.id || task.user === currentUser?.id;

  return (
    <div className="task-details">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>{task.title}</h2>
          {task.user && (
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Owner: <strong>{isOwner ? "You" : (task.user.name || "Unknown")}</strong>
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isOwner && (
            <>
              <div style={{ position: 'relative' }}>
                <button 
                  className="ghost sm" 
                  onClick={() => document.getElementById("file-upload").click()}
                  title="Attach file"
                  disabled={uploading}
                >
                  <Paperclip size={18} />
                </button>
                <input 
                  id="file-upload" 
                  type="file" 
                  hidden 
                  onChange={handleFileUpload}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <button 
                  className={`ghost sm ${showShare ? 'active' : ''}`} 
                  onClick={() => setShowShare(!showShare)}
                  title="Share task"
                >
                  <Share2 size={18} />
                </button>
                
                {showShare && (
                  <div className="card" style={{ 
                    position: 'absolute', 
                    right: 0, 
                    top: '100%', 
                    zIndex: 10, 
                    width: '260px', 
                    marginTop: '0.5rem',
                    padding: '1rem',
                    boxShadow: 'var(--shadow-md)'
                  }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>Share with user</h4>
                    <form onSubmit={handleShare} style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="email" 
                        placeholder="Enter email..." 
                        value={shareEmail}
                        onChange={(e) => setShareEmail(e.target.value)}
                        required
                        style={{ fontSize: '0.85rem', padding: '0.5rem' }}
                      />
                      <button type="submit" disabled={sharing} style={{ padding: '0.5rem' }}>
                        <Send size={16} />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {uploading && <p style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', marginBottom: '1rem' }}>Uploading file...</p>}

      <div className="details-grid">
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

      {task.attachments && task.attachments.length > 0 && (
        <div className="attachments-section" style={{ marginBottom: '1.5rem' }}>
          <strong style={{ display: 'block', marginBottom: '0.75rem' }}>Attachments ({task.attachments.length})</strong>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {task.attachments.map((file) => (
              <div key={file._id} className="attachment-item card" style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                padding: '0.75rem',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-primary)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                  <File size={18} color="var(--text-secondary)" />
                  <span style={{ fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className="ghost sm" title="View/Download">
                    <ExternalLink size={16} />
                  </a>
                  {isOwner && (
                    <button className="ghost sm text-danger" onClick={() => handleDeleteFile(file._id)} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
                  disabled={!isOwner}
                />
                <span className={st.completed ? "completed" : ""}>{st.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {task.sharedWith && task.sharedWith.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <strong>Shared with:</strong>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <div className="badge" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border-primary)' }}>
              {task.sharedWith.length} collaborator(s)
            </div>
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

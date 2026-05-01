import { Bell } from "lucide-react";
import { useState } from "react";

function NotificationBell({ notifications }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="notification-wrapper">
      <button className="ghost bell-btn" onClick={() => setIsOpen(!isOpen)}>
        <Bell size={20} />
        {notifications.length > 0 && <span className="bell-badge">{notifications.length}</span>}
      </button>

      {isOpen && (
        <div className="notification-dropdown card">
          <h4>Notifications</h4>
          {notifications.length === 0 ? (
            <p className="no-notif">No new notifications</p>
          ) : (
            <div className="notif-list">
              {notifications.map((n) => (
                <div key={n.id} className={`notif-item ${n.type}`}>
                  <strong>{n.title}</strong>
                  <span>{n.type === "overdue" ? "is overdue!" : "is due soon"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;

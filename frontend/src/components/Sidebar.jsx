import { Home, CheckSquare, BarChart2, User, Moon, Sun, LogOut, X, LayoutDashboard, CheckCircle2, Users } from "lucide-react";

function Sidebar({ activeTab, setActiveTab, theme, toggleTheme, onLogout, user, isOpen, onClose }) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tasks", label: "My Tasks", icon: CheckCircle2 },
    { id: "shared", label: "Shared Tasks", icon: Users },
    { id: "profile", label: "Profile", icon: User }
  ];

  const handleTabClick = (id) => {
    setActiveTab(id);
    if (onClose) onClose();
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? "open" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo-box">
            <CheckSquare className="logo-icon" />
            <span>TaskPro</span>
          </div>
          <button className="mobile-only ghost sm" onClick={onClose} style={{ position: 'absolute', right: '1rem', top: '1.5rem' }}>
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => handleTabClick(item.id)}
            >
              <item.icon className="nav-icon" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer" style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--border-primary)' }}>
          <button className="nav-item" onClick={toggleTheme}>
            {theme === "dark" ? <Sun className="nav-icon" /> : <Moon className="nav-icon" />}
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
          <button className="nav-item logout" onClick={onLogout} style={{ color: 'var(--danger)' }}>
            <LogOut className="nav-icon" />
            <span>Logout</span>
          </button>
          {user && (
            <div className="user-info" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="user-avatar" style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 'bold' }}>
                {user.name[0]}
              </div>
              <div className="user-details" style={{ overflow: 'hidden' }}>
                <p className="user-name" style={{ fontSize: '0.875rem', fontWeight: '600', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
                <p className="user-email" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

import { useState } from "react";
import { User, Mail, Shield, Palette, Save } from "lucide-react";
import toast from "react-hot-toast";

function Profile({ user, theme, toggleTheme }) {
  const [name, setName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simulate API call for now or implement if backend supports it
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-header" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div className="profile-avatar-large" style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'var(--accent-primary)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2rem',
          fontWeight: 'bold',
          margin: '0 auto 1rem'
        }}>
          {user?.name?.[0]}
        </div>
        <h2>{user?.name}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
      </div>

      <div className="profile-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <User size={20} color="var(--accent-primary)" />
            <h3 style={{ margin: 0 }}>Personal Information</h3>
          </div>
          <form onSubmit={handleUpdateProfile} className="form">
            <div className="input-group">
              <label style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
              />
            </div>
            <div className="input-group">
              <label style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
              <input
                type="email"
                value={user?.email}
                disabled
                style={{ background: 'var(--bg-tertiary)', cursor: 'not-allowed' }}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Email cannot be changed.</p>
            </div>
            <button type="submit" disabled={loading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', width: '100%', marginTop: '1rem' }}>
              <Save size={18} />
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Palette size={20} color="var(--accent-primary)" />
            <h3 style={{ margin: 0 }}>Appearance</h3>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '10px' }}>
            <div>
              <p style={{ margin: 0, fontWeight: '600' }}>Dark Mode</p>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Toggle dark/light theme</p>
            </div>
            <button className="ghost sm" onClick={toggleTheme}>
              {theme === 'dark' ? 'Disable' : 'Enable'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Profile;

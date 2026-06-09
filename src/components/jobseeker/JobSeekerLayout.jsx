import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../../services/api';

export default function JobSeekerLayout({ children }) {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/api/chat/jobseeker/unread-count');
        setUnread(data.count || 0);
      } catch { /* silent */ }
    };
    fetch();
    const interval = setInterval(fetch, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-section-label">Job Seeker</div>

        <NavLink to="/jobseeker/browse" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
          <span>🔍</span><span>Browse Jobs</span>
        </NavLink>

        <NavLink to="/jobseeker/applications" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
          <span>📋</span>
          <span>Applications</span>
          {unread > 0 && <span className="nav-unread-dot">{unread}</span>}
        </NavLink>

        <NavLink to="/jobseeker/profile" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
          <span>👤</span><span>Profile</span>
        </NavLink>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">
        {children}
      </main>

    </div>
  );
}
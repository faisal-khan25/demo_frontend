import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function ManagerLayout({ children }) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/api/chat/manager/unread-count');
        setUnread(data.count || 0);
      } catch { /* silent */ }
    };
    fetch();
    const interval = setInterval(fetch, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="manager-layout">

      {/* SIDEBAR */}
      <aside className="manager-sidebar">

        {/* PROFILE CARD */}
        <div className="manager-profile-card">
          <div className="manager-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'R'}
          </div>
          <div>
            <h4>{user?.name?.split(' ')[0]}</h4>
            <p>Recruiter</p>
          </div>
        </div>

        {/* TITLE */}
        <div className="sidebar-title">Recruiter Tools</div>

        {/* NAVIGATION */}
        <NavLink to="/manager/jobs" className={({ isActive }) => isActive ? 'manager-link active' : 'manager-link'}>
          <span>💼</span><span>Manage Jobs</span>
        </NavLink>

        <NavLink to="/manager/applicants" className={({ isActive }) => isActive ? 'manager-link active' : 'manager-link'}>
          <span>👥</span><span>Applicants</span>
        </NavLink>

        <NavLink to="/manager/company" className={({ isActive }) => isActive ? 'manager-link active' : 'manager-link'}>
          <span>🏢</span><span>Company Profile</span>
        </NavLink>

        <NavLink to="/manager/ats" className={({ isActive }) => isActive ? 'manager-link active' : 'manager-link'}>
          <span>🤖</span><span>ATS Analysis</span>
        </NavLink>

        <NavLink to="/manager/chat" className={({ isActive }) => isActive ? 'manager-link active' : 'manager-link'}>
          <span>💬</span>
          <span>Conversations</span>
          {unread > 0 && <span className="nav-unread-dot">{unread}</span>}
        </NavLink>

      </aside>

      {/* MAIN CONTENT */}
      <main className="manager-main">
        {children}
      </main>

      {/* MOBILE BOTTOM NAV */}
      <nav className="mobile-nav">

        <NavLink to="/manager/jobs" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
          <span>💼</span><small>Jobs</small>
        </NavLink>

        <NavLink to="/manager/applicants" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
          <span>👥</span><small>Applicants</small>
        </NavLink>

        <NavLink to="/manager/company" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
          <span>🏢</span><small>Company</small>
        </NavLink>

        <NavLink to="/manager/ats" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
          <span>🤖</span><small>ATS</small>
        </NavLink>

        <NavLink to="/manager/chat" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            💬
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: '-4px', right: '-6px',
                background: '#ef4444', color: '#fff', fontSize: '9px',
                fontWeight: 700, borderRadius: '8px', padding: '1px 4px', lineHeight: 1
              }}>{unread}</span>
            )}
          </span>
          <small>Chat</small>
        </NavLink>

      </nav>

    </div>
  );
}
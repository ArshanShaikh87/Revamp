import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import ErrorBoundary from '../modules/Quality-Process/components/ui/ErrorBoundary';
import { ArrowLeft, Home, LogOut } from 'lucide-react';

const HOME_PATH = '/main';

/** Layout of the Quality Process module only: no sidebar, just Back / Home / Logout. Other modules keep MainLayout. */
export default function QualityLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const uid = localStorage.getItem('uid') || 'admin';
  let displayName = uid.split('@')[0];
  let role = localStorage.getItem('isAdmin') === '1' ? 'Administrator' : 'User';

  try {
    const authUser = JSON.parse(localStorage.getItem('auth_user') || 'null');
    if (authUser) {
      displayName = authUser.username || displayName;
      role = authUser.role || role;
    }
  } catch (e) {
    console.error(e);
  }

  // react-router keeps the position in history.state.idx; 0 = first page of the tab, nothing to go back to.
  const handleBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(HOME_PATH);
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate('/auth/login', { replace: true });
  };

  return (
    <div className="quality-layout">
      <header className="quality-topbar">
        <div className="quality-topbar-left">
          <h7 className="quality-title"><b>Quality Process </b></h7>
           <button type="button" className="quality-btn" onClick={() => navigate(HOME_PATH)} title="Home" aria-label="Home">
            <Home size={18} />
            <span className="quality-btn-label">Home</span>
          </button>
          <button type="button" className="quality-btn" onClick={handleBack} title="Back" aria-label="Back">
            <ArrowLeft size={18} />
            <span className="quality-btn-label">Back</span>
          </button>
          
        </div>

        <div className="quality-topbar-right">
          <div className="user-profile">
            <div className="user-avatar">{displayName.substring(0, 2).toUpperCase()}</div>
            <div className="quality-user-info">
              <span className="quality-user-name">{displayName}</span>
              <span className="quality-user-role">{role}</span>
            </div>
          </div>
          <button type="button" className="quality-btn quality-btn-danger" onClick={handleLogout} title="Logout" aria-label="Logout">
            <LogOut size={18} />
            <span className="quality-btn-label">Logout</span>
          </button>
        </div>
      </header>

      <main className="quality-main page-container animate-fade-in">
        <ErrorBoundary name="This page" resetKey={location.key}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
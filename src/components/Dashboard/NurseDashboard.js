import React, { useState, useEffect } from 'react';
import { CssBaseline } from '@mui/material';
import {
  LocalHospitalRounded,
  HotelRounded,
  EventNoteRounded,
  AssignmentRounded,
  NotificationsNoneRounded,
  MenuRounded,
  CloseRounded,
  LogoutRounded,
  AccountCircleRounded,
} from '@mui/icons-material';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import './NurseDashboard.css';

const BASE = '/nurse-dashboard';

// Desktop = persistent sidebar. Below this width (tablet + mobile) the
// sidebar becomes a slide-in drawer. MUST match the 1024px media query in
// NurseDashboard.css (min-width: 1024px <-> max-width: 1023.98px).
const DESKTOP_QUERY = '(min-width: 1024px)';
const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

const SIDEBAR_ID = 'nd-sidebar';

// Sidebar links (same routes as before)
const LINKS = [
  { label: 'IPD Admissions', icon: HotelRounded, to: `${BASE}/NurseIPDAdmissionList` },
  { label: 'Daily Reports', icon: EventNoteRounded, to: `${BASE}/ViewDailyReports` },
  { label: 'Scheduled Procedures', icon: AssignmentRounded, to: `${BASE}/NurseScheduledProcedures` },
];

const isLinkActive = (pathname, to) =>
  pathname === to || pathname.startsWith(`${to}/`);

const NurseDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);
  const navigate = useNavigate();
  const location = useLocation();

  // Close the drawer on tablet/mobile after navigating
  useEffect(() => {
    if (!isDesktop()) setSidebarOpen(false);
  }, [location.pathname]);

  // Keep the sidebar state correct when the window is resized or rotated
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e) => setSidebarOpen(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // While the drawer is open as an overlay: lock page scroll, allow Esc to close
  useEffect(() => {
    if (!sidebarOpen || isDesktop()) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  // ---- Existing logic (unchanged): token check, then navigate ----
  const handleNav = (path) => {
    const token = localStorage.getItem('jwt');
    if (token && token !== 'null') {
      navigate(path);
      if (!isDesktop()) setSidebarOpen(false);
    } else {
      toast.error('Please login first.');
    }
  };

  // ---- Existing logic (unchanged): logout ----
  const handleLogout = () => {
    localStorage.removeItem('jwt');
    window.location.href = '/';
  };

  return (
    <div className="nd-layout">
      <CssBaseline />

      {/* SIDEBAR */}
      <aside
        id={SIDEBAR_ID}
        className={`nd-sidebar ${sidebarOpen ? 'nd-sidebar-open' : 'nd-sidebar-closed'}`}
      >
        <div className="nd-brand">
          <div className="nd-logo">
            <LocalHospitalRounded />
          </div>
          <div className="nd-brand-text">
            <h2>CarePlus</h2>
            <span>Nurse desk</span>
          </div>
        </div>

        <div className="nd-sidebar-scroll">
          <p className="nd-sidebar-heading">Ward work</p>

          <nav className="nd-sidebar-nav" aria-label="Nurse navigation">
            {LINKS.map((item) => {
              const Icon = item.icon;
              const active = isLinkActive(location.pathname, item.to);

              return (
                <button
                  type="button"
                  key={item.to}
                  className={`nd-link ${active ? 'active' : ''}`}
                  onClick={() => handleNav(item.to)}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon className="nd-nav-icon" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="nd-sidebar-bottom">
          <button type="button" className="nd-link nd-logout" onClick={handleLogout}>
            <LogoutRounded className="nd-nav-icon" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className={`nd-main ${sidebarOpen ? 'nd-main-expanded' : 'nd-main-full'}`}>
        <header className="nd-topbar">
          <div className="nd-topbar-left">
            <button
              type="button"
              className="nd-toggle"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              aria-controls={SIDEBAR_ID}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <CloseRounded /> : <MenuRounded />}
            </button>

            <div className="nd-topbar-title">
              <h3>Nurse Dashboard</h3>
              <p>Hospital Management System</p>
            </div>
          </div>

          <div className="nd-topbar-right">
            <button type="button" className="nd-icon-btn" aria-label="Notifications">
              <NotificationsNoneRounded />
              <span className="nd-notification-dot" aria-hidden="true" />
            </button>

            <div className="nd-profile">
              <div className="nd-avatar" aria-hidden="true">
                <AccountCircleRounded />
              </div>
              <div className="nd-profile-details">
                <h4>Nurse</h4>
                <span>Ward duty</span>
              </div>
            </div>
          </div>
        </header>

        <section className="nd-content">
          <Outlet />
        </section>
      </main>

      {/* DRAWER OVERLAY (tablet + mobile only, hidden on desktop by CSS) */}
      {sidebarOpen && (
        <div
          className="nd-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default NurseDashboard;
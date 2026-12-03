import React, { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import {
  LocalHospitalRounded,
  PeopleAltRounded,
  EventNoteRounded,
  HotelRounded,
  ScienceRounded,
  ChildCareRounded,
  ReceiptLongRounded,
  NotificationsNoneRounded,
  MenuRounded,
  CloseRounded,
  LogoutRounded,
  KeyboardArrowDownRounded,
  AccountCircleRounded,
} from "@mui/icons-material";

import "./ReceptionistDashboard.css";

const BASE = "/receptionist-dashboard";

// Desktop = persistent sidebar. Below this width (tablet + mobile) the
// sidebar becomes a slide-in drawer. MUST match the 1024px media query in
// ReceptionistDashboard.css (min-width: 1024px <-> max-width: 1023.98px).
const DESKTOP_QUERY = "(min-width: 1024px)";
const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

// Sidebar modules. Remove any child you do not want to show.
const MODULES = [
  {
    label: "Patients",
    icon: PeopleAltRounded,
    children: [
      { label: "Patient Registration", to: "patient-form" },
      { label: "View Patients", to: "viewPatient" },
    ],
  },
  {
    label: "Appointments & Visits",
    icon: EventNoteRounded,
    children: [
      { label: "Appointment List", to: "appointment-list" },
      { label: "Patient Visits Viewer", to: "patient-visits-viewer" },
    ],
  },
  {
    label: "IPD",
    icon: HotelRounded,
    children: [
      { label: "IPD Admission Form", to: "IPDAdmissionForm" },
      { label: "IPD Admission List", to: "IPDAdmissionList" },
      { label: "Discharge Patient", to: "DischargePatient" },
    ],
  },
  {
    label: "Procedures",
    icon: ScienceRounded,
    children: [
      { label: "Procedure Form", to: "ProcedureForm" },
      { label: "Anesthesia Form", to: "AnesthesiaForm" },
      { label: "View Anesthesia Form", to: "ViewAnesthesiaForm" },
    ],
  },
  {
    label: "Labour Room",
    icon: ChildCareRounded,
    children: [
      { label: "Labour Room", to: "LabourRoom" },
      { label: "View Labour Room", to: "ViewLabourRoom" },
    ],
  },
  {
    label: "Billing",
    icon: ReceiptLongRounded,
    children: [
      { label: "Create Bill", to: "Billing" },
      { label: "View Bill", to: "ViewBill" },
      { label: "Bill Payment History", to: "BillPaymentHistory" },
    ],
  },
];

const isChildActive = (pathname, to) =>
  pathname === `${BASE}/${to}` || pathname.startsWith(`${BASE}/${to}/`);

const ReceptionistDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);
  const [openMenu, setOpenMenu] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  // Close the drawer on tablet/mobile after navigating
  useEffect(() => {
    if (!isDesktop()) setSidebarOpen(false);
  }, [location.pathname]);

  // Keep the sidebar state correct when the window is resized or the
  // device is rotated (open on desktop, closed as a drawer otherwise)
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e) => setSidebarOpen(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // While the drawer is open as an overlay: lock page scroll, allow Esc to close
  useEffect(() => {
    if (!sidebarOpen || isDesktop()) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [sidebarOpen]);

  // Open the module that contains the current page
  useEffect(() => {
    const active = MODULES.find((m) =>
      m.children.some((c) => isChildActive(location.pathname, c.to))
    );
    if (active) setOpenMenu(active.label);
  }, [location.pathname]);

  // Block navigation when there is no login token (same check as before)
  const guardNav = (e) => {
    const token = localStorage.getItem("jwt");
    if (!token || token === "null") {
      e.preventDefault();
      toast.error("Please login first.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("jwt");
    navigate("/");
  };

  const atRoot =
    location.pathname === BASE || location.pathname === `${BASE}/`;

  return (
    <div className="rd-layout">
      {/* SIDEBAR */}
      <aside
        className={`rd-sidebar ${sidebarOpen ? "rd-sidebar-open" : "rd-sidebar-closed"}`}
      >
        <div className="rd-brand">
          <div className="rd-logo">
            <LocalHospitalRounded />
          </div>
          <div className="rd-brand-text">
            <h2>CarePlus</h2>
            <span>Receptionist desk</span>
          </div>
        </div>

        <div className="rd-sidebar-scroll">
          <p className="rd-sidebar-heading">Front desk</p>

          <nav className="rd-sidebar-nav" aria-label="Receptionist navigation">
            {MODULES.map((module) => {
              const Icon = module.icon;
              const isOpen = openMenu === module.label;
              const isActive = module.children.some((c) =>
                isChildActive(location.pathname, c.to)
              );

              return (
                <div className="rd-module" key={module.label}>
                  <button
                    type="button"
                    className={`rd-link rd-module-button ${isActive || isOpen ? "active" : ""}`}
                    onClick={() => setOpenMenu(isOpen ? "" : module.label)}
                    aria-expanded={isOpen}
                  >
                    <Icon className="rd-nav-icon" />
                    <span>{module.label}</span>
                    <KeyboardArrowDownRounded
                      className={`rd-arrow ${isOpen ? "rd-arrow-open" : ""}`}
                    />
                  </button>

                  <div className={`rd-submenu ${isOpen ? "rd-submenu-open" : ""}`}>
                    {module.children.map((item) => (
                      <NavLink
                        key={item.to}
                        to={`${BASE}/${item.to}`}
                        onClick={guardNav}
                        className={({ isActive: active }) =>
                          `rd-submenu-link ${active ? "rd-submenu-active" : ""}`
                        }
                      >
                        <span className="rd-submenu-dot" />
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="rd-sidebar-bottom">
          <button
            type="button"
            className="rd-link rd-logout"
            onClick={handleLogout}
          >
            <LogoutRounded className="rd-nav-icon" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className={`rd-main ${sidebarOpen ? "rd-main-expanded" : "rd-main-full"}`}>
        <header className="rd-topbar">
          <div className="rd-topbar-left">
            <button
              type="button"
              className="rd-toggle"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle sidebar"
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <CloseRounded /> : <MenuRounded />}
            </button>

            <div className="rd-topbar-title">
              <h3>Receptionist Dashboard</h3>
              <p>Welcome to CarePlus Hospital</p>
            </div>
          </div>

          <div className="rd-topbar-right">
            <button
              type="button"
              className="rd-icon-btn"
              aria-label="Notifications"
            >
              <NotificationsNoneRounded />
              <span className="rd-notification-dot" />
            </button>

            <div className="rd-profile">
              <div className="rd-avatar">
                <AccountCircleRounded />
              </div>
              <div className="rd-profile-details">
                <h4>Receptionist</h4>
                <span>Front desk</span>
              </div>
            </div>
          </div>
        </header>

        <section className="rd-content">
          {atRoot && (
            <div className="rd-welcome">
              <h2>Good to see you</h2>
              <p>Pick a section from the sidebar to register a patient, book a visit, or create a bill.</p>
            </div>
          )}
          <Outlet />
        </section>
      </main>

      {/* DRAWER OVERLAY (tablet + mobile only, hidden on desktop by CSS) */}
      {sidebarOpen && (
        <div className="rd-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
};

export default ReceptionistDashboard;
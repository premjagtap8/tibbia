import React from "react";
import { useNavigate } from "react-router-dom";
import {
  EventAvailableRounded,
  EventNoteRounded,
  ArrowForwardRounded,
} from "@mui/icons-material";

import "./PatientDashboard.css";

const PatientDashboard = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="pd-page">
      <div className="pd-container">
        <header className="pd-header">
          <p className="pd-eyebrow">Patient portal</p>
          <h1 className="pd-title">Welcome {user?.name}</h1>
          <p className="pd-subtitle">
            Manage your appointments quickly and easily.
          </p>
        </header>

        <div className="pd-grid">
          {/* BOOK APPOINTMENT */}
          <div className="pd-card">
            <div className="pd-card-icon" aria-hidden="true">
              <EventAvailableRounded />
            </div>
            <h2 className="pd-card-title">Book Appointment</h2>
            <p className="pd-card-text">Search doctors and book appointments.</p>
            <button
              type="button"
              className="pd-btn pd-btn-primary"
              onClick={() => navigate("/patient-dashboard/book-appointment")}
            >
              Book Now
              <ArrowForwardRounded className="pd-btn-icon" aria-hidden="true" />
            </button>
          </div>

          {/* MY APPOINTMENTS */}
          <div className="pd-card">
            <div className="pd-card-icon" aria-hidden="true">
              <EventNoteRounded />
            </div>
            <h2 className="pd-card-title">My Appointments</h2>
            <p className="pd-card-text">View upcoming and old appointments.</p>
            <button
              type="button"
              className="pd-btn pd-btn-outline"
              onClick={() => navigate("/patient-dashboard/my-appointments")}
            >
              View
              <ArrowForwardRounded className="pd-btn-icon" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;